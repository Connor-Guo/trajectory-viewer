"""
依赖注入
提供数据库连接池、查询服务等依赖
"""
from fastapi import Depends
import asyncpg
from backend.db.connection import get_db_pool
from backend.services.query_service import QueryService


async def get_query_service(
    pool: asyncpg.Pool = Depends(get_db_pool)
) -> QueryService:
    """获取查询服务实例"""
    return QueryService(pool)
