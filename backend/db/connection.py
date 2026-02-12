"""
数据库连接管理
使用asyncpg连接池实现高效的异步数据库操作
"""
import asyncpg
from typing import Optional
from backend.config import settings


class DatabasePool:
    """数据库连接池管理类"""

    def __init__(self):
        self.pool: Optional[asyncpg.Pool] = None

    async def connect(self):
        """创建数据库连接池"""
        if self.pool is None:
            self.pool = await asyncpg.create_pool(
                host=settings.DATABASE_HOST,
                port=settings.DATABASE_PORT,
                database=settings.DATABASE_NAME,
                user=settings.DATABASE_USER,
                password=settings.DATABASE_PASSWORD,
                min_size=settings.DB_POOL_MIN_SIZE,
                max_size=settings.DB_POOL_MAX_SIZE,
                command_timeout=60,
            )
            print(f"✓ 数据库连接池已创建 (min={settings.DB_POOL_MIN_SIZE}, max={settings.DB_POOL_MAX_SIZE})")

    async def disconnect(self):
        """关闭数据库连接池"""
        if self.pool is not None:
            await self.pool.close()
            self.pool = None
            print("✓ 数据库连接池已关闭")

    def get_pool(self) -> asyncpg.Pool:
        """获取连接池实例"""
        if self.pool is None:
            raise RuntimeError("数据库连接池未初始化，请先调用 connect()")
        return self.pool


# 全局数据库连接池实例
db_pool = DatabasePool()


async def get_db_pool() -> asyncpg.Pool:
    """
    依赖注入函数: 获取数据库连接池
    用于FastAPI路由的依赖注入
    """
    return db_pool.get_pool()
