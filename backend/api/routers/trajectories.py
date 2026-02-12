"""
轨迹查询API路由
"""
from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List, Optional
from datetime import date, datetime
from backend.models.trajectory import (
    TrajectoryPoint,
    TrajectoryQueryParams
)
from backend.services.query_service import QueryService
from backend.api.dependencies import get_query_service

router = APIRouter(prefix="/api/trajectories", tags=["trajectories"])


@router.get("", response_model=List[TrajectoryPoint])
async def query_trajectories(
    min_lon: float = Query(..., description="最小经度"),
    max_lon: float = Query(..., description="最大经度"),
    min_lat: float = Query(..., description="最小纬度"),
    max_lat: float = Query(..., description="最大纬度"),
    start_date: Optional[datetime] = Query(None, description="开始时间(支持精确到秒)"),
    end_date: Optional[datetime] = Query(None, description="结束时间(支持精确到秒)"),
    flight_no: Optional[str] = Query(None, description="航班号(支持正则表达式)"),
    aircraft_type: Optional[str] = Query(None, description="机型"),
    ad_type: Optional[str] = Query(None, description="到达/离场 (A/D)"),
    min_altitude: Optional[int] = Query(None, description="最小高度"),
    max_altitude: Optional[int] = Query(None, description="最大高度"),
    zoom_level: int = Query(10, description="地图缩放级别"),
    limit: int = Query(10000, le=200000, description="返回结果数量限制"),
    offset: int = Query(0, description="分页偏移量"),
    query_service: QueryService = Depends(get_query_service)
):
    """
    查询轨迹点

    支持按边界框、时间范围、航班号、机型等多条件过滤查询
    - 时间范围支持精确到秒
    - 航班号支持正则表达式匹配
    """
    params = TrajectoryQueryParams(
        min_lon=min_lon,
        max_lon=max_lon,
        min_lat=min_lat,
        max_lat=max_lat,
        start_date=start_date,
        end_date=end_date,
        flight_no=flight_no,
        aircraft_type=aircraft_type,
        ad_type=ad_type,
        min_altitude=min_altitude,
        max_altitude=max_altitude,
        zoom_level=zoom_level,
        limit=limit,
        offset=offset
    )

    try:
        results = await query_service.query_trajectories(params)
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"查询失败: {str(e)}")


@router.get("/{flight_no}", response_model=List[TrajectoryPoint])
async def get_trajectory_by_flight(
    flight_no: str,
    start_time: Optional[str] = Query(None, description="开始时间"),
    end_time: Optional[str] = Query(None, description="结束时间"),
    query_service: QueryService = Depends(get_query_service)
):
    """
    根据航班号查询完整轨迹
    """
    try:
        results = await query_service.query_trajectory_by_flight(
            flight_no=flight_no,
            start_time=start_time,
            end_time=end_time
        )
        if not results:
            raise HTTPException(status_code=404, detail=f"未找到航班 {flight_no} 的轨迹")
        return results
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"查询失败: {str(e)}")


@router.get("/metadata/date-range")
async def get_date_range(
    query_service: QueryService = Depends(get_query_service)
):
    """
    获取数据库中的日期范围（最早和最新日期）
    """
    try:
        result = await query_service.get_date_range()
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"获取日期范围失败: {str(e)}")
