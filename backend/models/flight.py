"""
航班数据模型
"""
from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel


class Flight(BaseModel):
    """航班信息"""
    flight_no: str
    date: date
    aircraft_type: Optional[str] = None
    origin: Optional[str] = None
    destination: Optional[str] = None
    ad_type: Optional[str] = None
    runway: Optional[str] = None
    route: Optional[str] = None
    direction: Optional[str] = None
    first_timestamp: Optional[datetime] = None
    last_timestamp: Optional[datetime] = None
    point_count: Optional[int] = None
    terminal_area: Optional[str] = None

    class Config:
        from_attributes = True


class FlightQueryParams(BaseModel):
    """航班查询参数"""
    date: Optional[date] = None
    ad_type: Optional[str] = None
    terminal_area: Optional[str] = None
    limit: int = 100
    offset: int = 0
