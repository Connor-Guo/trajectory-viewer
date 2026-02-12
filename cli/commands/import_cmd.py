"""
数据导入命令
"""
import typer
from rich.console import Console
from rich.progress import Progress, track
from pathlib import Path
import pandas as pd
import psycopg2
from psycopg2.extras import execute_values
import h3
from datetime import datetime
import sys
import os

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from backend.config import settings

app = typer.Typer()
console = Console()


def get_db_connection():
    """创建数据库连接"""
    return psycopg2.connect(
        host=settings.DATABASE_HOST,
        port=settings.DATABASE_PORT,
        database=settings.DATABASE_NAME,
        user=settings.DATABASE_USER,
        password=settings.DATABASE_PASSWORD
    )


@app.command()
def csv(
    file: Path = typer.Argument(..., help="CSV文件路径", exists=True),
    terminal: str = typer.Option("ZSNJ", "--terminal", "-t", help="终端区代码"),
    chunk_size: int = typer.Option(5000, "--chunk-size", "-c", help="每批次处理的行数"),
):
    """
    从CSV文件导入轨迹数据

    示例:
        trajectory-cli import csv data/dev/CA3699.csv
        trajectory-cli import csv data/raw/ZSNJ/20260120_arr_traj.csv -t ZSNJ
    """
    console.print(f"\n[bold cyan]开始导入轨迹数据[/bold cyan]")
    console.print(f"文件: {file}")
    console.print(f"终端区: {terminal}")
    console.print(f"批次大小: {chunk_size}\n")

    try:
        # 读取CSV文件行数
        total_rows = sum(1 for _ in open(file, encoding='utf-8')) - 1
        console.print(f"总行数: {total_rows:,}\n")

        # 连接数据库
        conn = get_db_connection()
        cursor = conn.cursor()

        # 统计信息
        total_inserted = 0
        flights_set = set()

        # 分块读取CSV
        with Progress() as progress:
            task = progress.add_task("[green]导入中...", total=total_rows)

            for chunk in pd.read_csv(file, chunksize=chunk_size):
                # 数据清洗和转换
                records = []

                for _, row in chunk.iterrows():
                    try:
                        # 计算H3索引
                        h3_11 = h3.latlng_to_cell(row['Latitude'], row['Longitude'], 11)
                        h3_9 = h3.latlng_to_cell(row['Latitude'], row['Longitude'], 9)

                        # 解析时间戳
                        if isinstance(row['Timestamp'], str):
                            timestamp = datetime.strptime(row['Timestamp'], '%Y/%m/%d %H:%M:%S')
                        else:
                            timestamp = row['Timestamp']

                        # 提取日期
                        date = timestamp.date()

                        # 构建PostGIS Point几何
                        # 格式: SRID=4326;POINT Z (lon lat alt)
                        altitude = row.get('Altitude', 0)
                        if pd.isna(altitude):
                            altitude = 0

                        # 构建记录
                        record = (
                            row['Flight_No'],
                            timestamp,
                            f"SRID=4326;POINT Z ({row['Longitude']} {row['Latitude']} {altitude})",
                            int(altitude) if not pd.isna(altitude) else None,
                            int(row['Speed']) if not pd.isna(row['Speed']) else None,
                            int(row['Vertical_Speed']) if not pd.isna(row['Vertical_Speed']) else None,
                            float(row['Heading']) if not pd.isna(row['Heading']) else None,
                            h3_11,
                            h3_9,
                            float(row['E']) if not pd.isna(row['E']) else None,
                            float(row['N']) if not pd.isna(row['N']) else None,
                            float(row['U']) if not pd.isna(row['U']) else None,
                            row.get('Aircraft_Type'),
                            row.get('A/D'),
                            row.get('Runway'),
                            row.get('Route'),
                            row.get('Direction'),
                            date
                        )

                        records.append(record)
                        flights_set.add((row['Flight_No'], date))

                    except Exception as e:
                        console.print(f"[yellow]警告: 跳过无效行 - {e}[/yellow]")
                        continue

                # 批量插入（使用临时表去重）
                if records:
                    # 先插入到临时表
                    cursor.execute("""
                        CREATE TEMP TABLE IF NOT EXISTS temp_trajectories (
                            flight_no VARCHAR(20),
                            timestamp TIMESTAMPTZ,
                            position GEOMETRY(PointZ, 4326),
                            altitude INTEGER,
                            speed INTEGER,
                            vertical_speed INTEGER,
                            heading DECIMAL(5,2),
                            h3_index_11 VARCHAR(15),
                            h3_index_9 VARCHAR(15),
                            e DOUBLE PRECISION,
                            n DOUBLE PRECISION,
                            u DOUBLE PRECISION,
                            aircraft_type VARCHAR(10),
                            ad_type CHAR(1),
                            runway VARCHAR(10),
                            route TEXT,
                            direction VARCHAR(10),
                            date DATE
                        ) ON COMMIT DROP
                    """)

                    temp_insert_query = """
                    INSERT INTO temp_trajectories VALUES %s
                    """
                    execute_values(cursor, temp_insert_query, records, page_size=1000)

                    # 从临时表去重后插入到正式表
                    cursor.execute("""
                        INSERT INTO trajectories (
                            flight_no, timestamp, position, altitude, speed,
                            vertical_speed, heading, h3_index_11, h3_index_9,
                            e, n, u, aircraft_type, ad_type, runway, route, direction, date
                        )
                        SELECT DISTINCT ON (flight_no, timestamp, date)
                            flight_no, timestamp, position, altitude, speed,
                            vertical_speed, heading, h3_index_11, h3_index_9,
                            e, n, u, aircraft_type, ad_type, runway, route, direction, date
                        FROM temp_trajectories
                        ON CONFLICT DO NOTHING
                    """)

                    inserted_count = cursor.rowcount
                    conn.commit()

                    total_inserted += inserted_count
                    progress.update(task, advance=len(chunk))

        # 更新航班元数据表
        console.print("\n[cyan]更新航班元数据...[/cyan]")

        for flight_no, date in flights_set:
            # 计算航班统计信息
            cursor.execute("""
                INSERT INTO flights (
                    flight_no, date, aircraft_type, ad_type, runway, route, direction,
                    first_timestamp, last_timestamp, point_count, terminal_area
                )
                SELECT
                    %s as flight_no,
                    %s as date,
                    MAX(aircraft_type) as aircraft_type,
                    MAX(ad_type) as ad_type,
                    MAX(runway) as runway,
                    MAX(route) as route,
                    MAX(direction) as direction,
                    MIN(timestamp) as first_timestamp,
                    MAX(timestamp) as last_timestamp,
                    COUNT(*) as point_count,
                    %s as terminal_area
                FROM trajectories
                WHERE flight_no = %s AND date = %s
                ON CONFLICT (flight_no, date) DO UPDATE SET
                    point_count = EXCLUDED.point_count,
                    last_timestamp = EXCLUDED.last_timestamp
            """, (flight_no, date, terminal, flight_no, date))

        conn.commit()

        # 关闭连接
        cursor.close()
        conn.close()

        # 显示统计信息
        console.print("\n[bold green]✓ 导入完成![/bold green]")
        console.print(f"导入轨迹点: {total_inserted:,} 条")
        console.print(f"涉及航班: {len(flights_set)} 个\n")

    except Exception as e:
        console.print(f"\n[bold red]✗ 导入失败: {e}[/bold red]\n")
        raise typer.Exit(code=1)


@app.command()
def directory(
    dir_path: Path = typer.Argument(..., help="目录路径", exists=True, file_okay=False),
    pattern: str = typer.Option("*.csv", "--pattern", "-p", help="文件匹配模式"),
    terminal: str = typer.Option("ZSNJ", "--terminal", "-t", help="终端区代码"),
):
    """
    批量导入目录下的所有CSV文件

    示例:
        trajectory-cli import directory data/raw/ZSNJ
        trajectory-cli import directory data/raw/ZSNJ --pattern "*_arr_*.csv"
    """
    console.print(f"\n[bold cyan]批量导入数据[/bold cyan]")
    console.print(f"目录: {dir_path}")
    console.print(f"模式: {pattern}")
    console.print(f"终端区: {terminal}\n")

    # 查找所有匹配的CSV文件
    csv_files = list(dir_path.glob(pattern))

    if not csv_files:
        console.print(f"[yellow]未找到匹配的文件[/yellow]")
        raise typer.Exit(code=1)

    console.print(f"找到 {len(csv_files)} 个文件\n")

    # 逐个导入
    success_count = 0
    fail_count = 0

    for i, csv_file in enumerate(csv_files, 1):
        console.print(f"[cyan]({i}/{len(csv_files)}) {csv_file.name}[/cyan]")
        try:
            # 直接调用csv函数
            csv(file=csv_file, terminal=terminal, chunk_size=5000)
            success_count += 1
        except Exception as e:
            console.print(f"[red]文件 {csv_file.name} 导入失败: {e}[/red]\n")
            fail_count += 1
            continue

    console.print(f"\n[bold green]✓ 批量导入完成![/bold green]")
    console.print(f"成功: {success_count} 个, 失败: {fail_count} 个\n")
