"""
数据库管理命令
"""
import typer
from rich.console import Console
from rich.prompt import Confirm
import psycopg2
from psycopg2.extensions import ISOLATION_LEVEL_AUTOCOMMIT
from pathlib import Path
import sys
import os

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from backend.config import settings

app = typer.Typer()
console = Console()


def get_db_connection(database=None):
    """创建数据库连接"""
    return psycopg2.connect(
        host=settings.DATABASE_HOST,
        port=settings.DATABASE_PORT,
        database=database or settings.DATABASE_NAME,
        user=settings.DATABASE_USER,
        password=settings.DATABASE_PASSWORD
    )


@app.command()
def reset():
    """
    重置数据库（删除并重建）

    警告：这会删除所有数据！

    示例:
        trajectory-cli db reset
    """
    console.print("\n[bold red]⚠️  警告：此操作将删除数据库中的所有数据！[/bold red]\n")

    if not Confirm.ask("确定要继续吗？", default=False):
        console.print("[yellow]操作已取消[/yellow]")
        raise typer.Exit()

    try:
        # 连接到postgres数据库（不是目标数据库）
        console.print("[cyan]连接到PostgreSQL...[/cyan]")
        conn = get_db_connection('postgres')
        conn.set_isolation_level(ISOLATION_LEVEL_AUTOCOMMIT)
        cursor = conn.cursor()

        # 断开所有连接
        console.print(f"[cyan]断开数据库 {settings.DATABASE_NAME} 的所有连接...[/cyan]")
        cursor.execute(f"""
            SELECT pg_terminate_backend(pg_stat_activity.pid)
            FROM pg_stat_activity
            WHERE pg_stat_activity.datname = '{settings.DATABASE_NAME}'
              AND pid <> pg_backend_pid();
        """)

        # 删除数据库
        console.print(f"[cyan]删除数据库 {settings.DATABASE_NAME}...[/cyan]")
        cursor.execute(f'DROP DATABASE IF EXISTS {settings.DATABASE_NAME}')

        # 重新创建数据库
        console.print(f"[cyan]创建数据库 {settings.DATABASE_NAME}...[/cyan]")
        cursor.execute(f'CREATE DATABASE {settings.DATABASE_NAME}')

        cursor.close()
        conn.close()

        # 连接到新数据库并执行schema
        console.print("[cyan]执行数据库schema...[/cyan]")
        conn = get_db_connection()
        cursor = conn.cursor()

        # 读取schema.sql
        schema_path = Path(__file__).parent.parent.parent / 'backend' / 'db' / 'schema.sql'
        with open(schema_path, 'r', encoding='utf-8') as f:
            schema_sql = f.read()

        cursor.execute(schema_sql)
        conn.commit()

        cursor.close()
        conn.close()

        console.print("\n[bold green]✓ 数据库重置完成！[/bold green]\n")

    except Exception as e:
        console.print(f"\n[bold red]✗ 操作失败: {e}[/bold red]\n")
        raise typer.Exit(code=1)


@app.command()
def deduplicate():
    """
    删除数据库中的重复数据

    根据 (flight_no, timestamp, date) 组合删除重复记录，保留ID最小的记录

    示例:
        trajectory-cli db deduplicate
    """
    console.print("\n[bold cyan]开始检查重复数据...[/bold cyan]\n")

    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        # 查找重复数据
        cursor.execute("""
            SELECT flight_no, timestamp, date, COUNT(*) as count
            FROM trajectories
            GROUP BY flight_no, timestamp, date
            HAVING COUNT(*) > 1
            ORDER BY count DESC
            LIMIT 10
        """)

        duplicates = cursor.fetchall()

        if not duplicates:
            console.print("[green]未发现重复数据[/green]\n")
            cursor.close()
            conn.close()
            return

        console.print(f"[yellow]发现重复数据，前10个示例：[/yellow]")
        for flight_no, timestamp, date, count in duplicates:
            console.print(f"  {flight_no} @ {timestamp}: {count} 条记录")

        # 统计总重复数
        cursor.execute("""
            SELECT SUM(count - 1) as total_duplicates
            FROM (
                SELECT COUNT(*) as count
                FROM trajectories
                GROUP BY flight_no, timestamp, date
                HAVING COUNT(*) > 1
            ) subquery
        """)
        total_duplicates = cursor.fetchone()[0]

        console.print(f"\n[yellow]总共需要删除约 {total_duplicates:,} 条重复记录[/yellow]\n")

        if not Confirm.ask("确定要删除这些重复数据吗？", default=False):
            console.print("[yellow]操作已取消[/yellow]")
            cursor.close()
            conn.close()
            raise typer.Exit()

        # 删除重复数据，保留ID最小的记录
        console.print("\n[cyan]删除重复数据中...[/cyan]")
        cursor.execute("""
            DELETE FROM trajectories t1
            USING trajectories t2
            WHERE t1.flight_no = t2.flight_no
              AND t1.timestamp = t2.timestamp
              AND t1.date = t2.date
              AND t1.id > t2.id
        """)

        deleted_count = cursor.rowcount
        conn.commit()

        cursor.close()
        conn.close()

        console.print(f"\n[bold green]✓ 删除完成！共删除 {deleted_count:,} 条重复记录[/bold green]\n")

    except Exception as e:
        console.print(f"\n[bold red]✗ 操作失败: {e}[/bold red]\n")
        raise typer.Exit(code=1)


@app.command()
def stats():
    """
    显示数据库统计信息

    示例:
        trajectory-cli db stats
    """
    try:
        conn = get_db_connection()
        cursor = conn.cursor()

        console.print("\n[bold cyan]数据库统计信息[/bold cyan]\n")

        # 轨迹点总数
        cursor.execute("SELECT COUNT(*) FROM trajectories")
        trajectory_count = cursor.fetchone()[0]
        console.print(f"轨迹点总数: [green]{trajectory_count:,}[/green]")

        # 航班总数
        cursor.execute("SELECT COUNT(*) FROM flights")
        flight_count = cursor.fetchone()[0]
        console.print(f"航班总数: [green]{flight_count:,}[/green]")

        # 日期范围
        cursor.execute("SELECT MIN(date), MAX(date) FROM trajectories")
        date_range = cursor.fetchone()
        if date_range[0]:
            console.print(f"日期范围: [green]{date_range[0]}[/green] 至 [green]{date_range[1]}[/green]")

        # 检查重复数据
        cursor.execute("""
            SELECT COUNT(*) FROM (
                SELECT flight_no, timestamp, date
                FROM trajectories
                GROUP BY flight_no, timestamp, date
                HAVING COUNT(*) > 1
            ) duplicates
        """)
        duplicate_groups = cursor.fetchone()[0]
        if duplicate_groups > 0:
            console.print(f"\n[yellow]⚠️  发现 {duplicate_groups:,} 组重复数据[/yellow]")
            console.print("[yellow]   建议运行: trajectory-cli db deduplicate[/yellow]")
        else:
            console.print(f"\n[green]✓ 无重复数据[/green]")

        # 按日期统计
        console.print("\n[cyan]每日轨迹点统计:[/cyan]")
        cursor.execute("""
            SELECT date, COUNT(*) as count
            FROM trajectories
            GROUP BY date
            ORDER BY date DESC
            LIMIT 10
        """)
        for date, count in cursor.fetchall():
            console.print(f"  {date}: {count:,} 个点")

        cursor.close()
        conn.close()

        console.print()

    except Exception as e:
        console.print(f"\n[bold red]✗ 获取统计信息失败: {e}[/bold red]\n")
        raise typer.Exit(code=1)
