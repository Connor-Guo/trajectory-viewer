"""
航班查询API路由
"""
from fastapi import APIRouter, Depends, Query, HTTPException
from typing import List, Optional
from datetime import date
from backend.models.flight import Flight
from backend.services.query_service import QueryService
from backend.api.dependencies import get_query_service

router = APIRouter(prefix="/api/flights", tags=["flights"])


@router.get("", response_model=List[Flight])
async def query_flights(
    date_param: Optional[date] = Query(None, alias="date", description="日期"),
    ad_type: Optional[str] = Query(None, description="到达/离场 (A/D)"),
    terminal_area: Optional[str] = Query(None, description="终端区"),
    limit: int = Query(100, le=1000, description="返回结果数量限制"),
    offset: int = Query(0, description="分页偏移量"),
    query_service: QueryService = Depends(get_query_service)
):
    """
    查询航班列表
    """
    try:
        results = await query_service.query_flights(
            query_date=date_param,
            ad_type=ad_type,
            terminal_area=terminal_area,
            limit=limit,
            offset=offset
        )
        return results
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"查询失败: {str(e)}")


@router.get("/{flight_no}", response_model=Flight)
async def get_flight_info(
    flight_no: str,
    date_param: date = Query(..., alias="date", description="日期"),
    query_service: QueryService = Depends(get_query_service)
):
    """
    获取单个航班信息
    """
    try:
        result = await query_service.get_flight_info(flight_no, date_param)
        if not result:
            raise HTTPException(status_code=404, detail=f"未找到航班 {flight_no}")
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"查询失败: {str(e)}")
