"""
查询服务
实现轨迹查询、空间查询、聚合等核心功能
"""
import asyncpg
from typing import List, Optional
from datetime import date
from backend.models.trajectory import TrajectoryPoint, TrajectoryQueryParams
from backend.models.flight import Flight


class QueryService:
    """查询服务类"""

    def __init__(self, pool: asyncpg.Pool):
        self.pool = pool

    async def query_trajectories(
        self,
        params: TrajectoryQueryParams
    ) -> List[TrajectoryPoint]:
        """
        查询轨迹点
        根据边界框、时间范围、过滤条件等查询轨迹数据
        """
        # 构建SQL查询
        query = """
        SELECT
            id,
            flight_no,
            timestamp,
            ST_X(position::geometry) as longitude,
            ST_Y(position::geometry) as latitude,
            altitude,
            speed,
            vertical_speed,
            heading,
            aircraft_type,
            ad_type,
            runway,
            route,
            direction,
            h3_index_11
        FROM trajectories
        WHERE position && ST_MakeEnvelope($1, $2, $3, $4, 4326)
        """

        params_list = [params.min_lon, params.min_lat, params.max_lon, params.max_lat]
        param_index = 5

        # 添加时间过滤（使用timestamp字段，支持精确到秒）
        if params.start_date:
            query += f" AND timestamp >= ${param_index}"
            params_list.append(params.start_date)
            param_index += 1

        if params.end_date:
            query += f" AND timestamp <= ${param_index}"
            params_list.append(params.end_date)
            param_index += 1

        # 添加航班号过滤（支持正则表达式）
        if params.flight_no:
            query += f" AND flight_no ~ ${param_index}"
            params_list.append(params.flight_no)
            param_index += 1

        # 添加机型过滤
        if params.aircraft_type:
            query += f" AND aircraft_type = ${param_index}"
            params_list.append(params.aircraft_type)
            param_index += 1

        # 添加到达/离场过滤
        if params.ad_type:
            query += f" AND ad_type = ${param_index}"
            params_list.append(params.ad_type)
            param_index += 1

        # 添加高度范围过滤
        if params.min_altitude is not None:
            query += f" AND altitude >= ${param_index}"
            params_list.append(params.min_altitude)
            param_index += 1

        if params.max_altitude is not None:
            query += f" AND altitude <= ${param_index}"
            params_list.append(params.max_altitude)
            param_index += 1

        # 排序和分页
        query += f" ORDER BY timestamp LIMIT ${param_index} OFFSET ${param_index + 1}"
        params_list.extend([params.limit, params.offset])

        # 执行查询
        async with self.pool.acquire() as conn:
            rows = await conn.fetch(query, *params_list)

        # 转换为Pydantic模型
        return [TrajectoryPoint(**dict(row)) for row in rows]

    async def query_trajectory_by_flight(
        self,
        flight_no: str,
        start_time: Optional[str] = None,
        end_time: Optional[str] = None
    ) -> List[TrajectoryPoint]:
        """
        根据航班号查询完整轨迹
        """
        query = """
        SELECT
            id,
            flight_no,
            timestamp,
            ST_X(position::geometry) as longitude,
            ST_Y(position::geometry) as latitude,
            altitude,
            speed,
            vertical_speed,
            heading,
            aircraft_type,
            ad_type,
            runway,
            route,
            direction,
            h3_index_11
        FROM trajectories
        WHERE flight_no = $1
        """

        params_list = [flight_no]
        param_index = 2

        if start_time:
            query += f" AND timestamp >= ${param_index}"
            params_list.append(start_time)
            param_index += 1

        if end_time:
            query += f" AND timestamp <= ${param_index}"
            params_list.append(end_time)
            param_index += 1

        query += " ORDER BY timestamp"

        async with self.pool.acquire() as conn:
            rows = await conn.fetch(query, *params_list)

        return [TrajectoryPoint(**dict(row)) for row in rows]

    async def query_flights(
        self,
        query_date: Optional[date] = None,
        ad_type: Optional[str] = None,
        terminal_area: Optional[str] = None,
        limit: int = 100,
        offset: int = 0
    ) -> List[Flight]:
        """
        查询航班列表
        """
        query = "SELECT * FROM flights WHERE 1=1"
        params_list = []
        param_index = 1

        if query_date:
            query += f" AND date = ${param_index}"
            params_list.append(query_date)
            param_index += 1

        if ad_type:
            query += f" AND ad_type = ${param_index}"
            params_list.append(ad_type)
            param_index += 1

        if terminal_area:
            query += f" AND terminal_area = ${param_index}"
            params_list.append(terminal_area)
            param_index += 1

        query += f" ORDER BY first_timestamp DESC LIMIT ${param_index} OFFSET ${param_index + 1}"
        params_list.extend([limit, offset])

        async with self.pool.acquire() as conn:
            rows = await conn.fetch(query, *params_list)

        return [Flight(**dict(row)) for row in rows]

    async def get_flight_info(self, flight_no: str, query_date: date) -> Optional[Flight]:
        """获取单个航班信息"""
        query = "SELECT * FROM flights WHERE flight_no = $1 AND date = $2"

        async with self.pool.acquire() as conn:
            row = await conn.fetchrow(query, flight_no, query_date)

        if row:
            return Flight(**dict(row))
        return None

    async def get_date_range(self):
        """
        获取数据库中轨迹数据的日期范围
        返回最早和最新的日期
        """
        query = """
        SELECT
            MIN(date) as min_date,
            MAX(date) as max_date
        FROM trajectories
        """

        async with self.pool.acquire() as conn:
            row = await conn.fetchrow(query)

        return {
            "min_date": row['min_date'].isoformat() if row['min_date'] else None,
            "max_date": row['max_date'].isoformat() if row['max_date'] else None
        }
