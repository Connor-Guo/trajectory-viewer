"""
测试脚本：检查数据库中是否有重复数据
"""
import asyncio
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv()

async def check_duplicates():
    # 连接数据库
    conn = await asyncpg.connect(
        host=os.getenv('DB_HOST', 'localhost'),
        port=int(os.getenv('DB_PORT', 5432)),
        user=os.getenv('DB_USER', 'postgres'),
        password=os.getenv('DB_PASSWORD', 'postgres'),
        database=os.getenv('DB_NAME', 'trajectory_db')
    )
    
    try:
        # 检查是否有重复记录
        print("=== 检查完全重复的记录 ===")
        query1 = """
        SELECT
            flight_no,
            timestamp,
            ST_X(position::geometry) as lon,
            ST_Y(position::geometry) as lat,
            altitude,
            COUNT(*) as duplicate_count
        FROM trajectories
        GROUP BY flight_no, timestamp, position, altitude
        HAVING COUNT(*) > 1
        LIMIT 10;
        """
        result1 = await conn.fetch(query1)
        if result1:
            print(f"发现 {len(result1)} 组重复记录:")
            for row in result1:
                print(f"  航班: {row['flight_no']}, 时间: {row['timestamp']}, 重复次数: {row['duplicate_count']}")
        else:
            print("没有发现完全重复的记录")
        
        # 检查某个航班的点数
        print("\n=== 检查航班点数统计 ===")
        query2 = """
        SELECT
            flight_no,
            COUNT(*) as point_count,
            COUNT(DISTINCT (timestamp, ST_X(position::geometry), ST_Y(position::geometry), altitude)) as unique_count
        FROM trajectories
        GROUP BY flight_no
        ORDER BY point_count DESC
        LIMIT 5;
        """
        result2 = await conn.fetch(query2)
        print(f"点数最多的5个航班:")
        for row in result2:
            print(f"  {row['flight_no']}: 总点数={row['point_count']}, 唯一点数={row['unique_count']}")
            if row['point_count'] != row['unique_count']:
                print(f"    ⚠️ 发现重复! 重复点数: {row['point_count'] - row['unique_count']}")
        
        # 测试API查询
        print("\n=== 测试API查询（模拟前端请求）===")
        query3 = """
        SELECT
            id,
            flight_no,
            timestamp,
            ST_X(position::geometry) as longitude,
            ST_Y(position::geometry) as latitude,
            altitude
        FROM trajectories
        WHERE position && ST_MakeEnvelope(118.0, 31.0, 119.0, 32.0, 4326)
        ORDER BY timestamp
        LIMIT 100;
        """
        result3 = await conn.fetch(query3)
        
        # 检查返回结果中是否有重复的id
        ids = [row['id'] for row in result3]
        unique_ids = set(ids)
        print(f"API返回了 {len(result3)} 条记录, 唯一ID数: {len(unique_ids)}")
        if len(ids) != len(unique_ids):
            print("⚠️ API返回的数据中有重复的ID!")
            from collections import Counter
            duplicates = [item for item, count in Counter(ids).items() if count > 1]
            print(f"重复的ID: {duplicates[:5]}")
        
    finally:
        await conn.close()

if __name__ == '__main__':
    asyncio.run(check_duplicates())
