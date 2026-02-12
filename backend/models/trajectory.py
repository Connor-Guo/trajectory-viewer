"""
轨迹数据模型
定义轨迹点、航班等数据的Pydantic模型，用于API请求和响应的验证
"""
from datetime import datetime, date
from typing import Optional, List
from pydantic import BaseModel, Field


class TrajectoryPoint(BaseModel):
    """单个轨迹点"""
    id: int
    flight_no: str
    timestamp: datetime
    longitude: float
    latitude: float
    altitude: Optional[int] = None
    speed: Optional[int] = None
    vertical_speed: Optional[int] = None
    heading: Optional[float] = None
    aircraft_type: Optional[str] = None
    ad_type: Optional[str] = None
    runway: Optional[str] = None
    route: Optional[str] = None
    direction: Optional[str] = None
    h3_index_11: Optional[str] = None

    class Config:
        from_attributes = True


class TrajectoryQueryParams(BaseModel):
    """轨迹查询参数"""
    min_lon: float = Field(..., description="最小经度")
    max_lon: float = Field(..., description="最大经度")
    min_lat: float = Field(..., description="最小纬度")
    max_lat: float = Field(..., description="最大纬度")
    start_date: Optional[datetime] = Field(None, description="开始时间(支持精确到秒)")
    end_date: Optional[datetime] = Field(None, description="结束时间(支持精确到秒)")
    flight_no: Optional[str] = Field(None, description="航班号(支持正则表达式)")
    aircraft_type: Optional[str] = Field(None, description="机型")
    ad_type: Optional[str] = Field(None, description="到达/离场 (A/D)")
    min_altitude: Optional[int] = Field(None, description="最小高度")
    max_altitude: Optional[int] = Field(None, description="最大高度")
    zoom_level: int = Field(10, description="地图缩放级别")
    limit: int = Field(1000, description="返回结果数量限制")
    offset: int = Field(0, description="分页偏移量")


class TrajectoryImportRequest(BaseModel):
    """轨迹导入请求"""
    file_path: str
    terminal_area: Optional[str] = "ZSNJ"


class TrajectoryImportResponse(BaseModel):
    """轨迹导入响应"""
    message: str
    filename: str
    total_points: Optional[int] = None
    total_flights: Optional[int] = None
