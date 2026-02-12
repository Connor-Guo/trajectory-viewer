"""
FastAPI主应用
启动后端服务的入口文件
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
import sys

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(__file__))))

from backend.config import settings
from backend.db.connection import db_pool
from backend.api.routers import trajectories, flights


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时: 创建数据库连接池
    print("=" * 50)
    print("🚀 正在启动轨迹可视化后端服务...")
    print("=" * 50)
    await db_pool.connect()
    print(f"✓ 数据库: {settings.DATABASE_HOST}:{settings.DATABASE_PORT}/{settings.DATABASE_NAME}")
    print(f"✓ API地址: http://{settings.API_HOST}:{settings.API_PORT}")
    print(f"✓ API文档: http://{settings.API_HOST}:{settings.API_PORT}/docs")
    print("=" * 50)

    yield

    # 关闭时: 关闭数据库连接池
    print("\n" + "=" * 50)
    print("🛑 正在关闭服务...")
    await db_pool.disconnect()
    print("✓ 服务已关闭")
    print("=" * 50)


# 创建FastAPI应用
app = FastAPI(
    title="轨迹可视化API",
    description="终端区航迹可视化与处理工具后端API",
    version="1.0.0",
    lifespan=lifespan
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 注册路由
app.include_router(trajectories.router)
app.include_router(flights.router)


@app.get("/")
async def root():
    """根路径"""
    return {
        "message": "轨迹可视化API服务",
        "version": "1.0.0",
        "docs": "/docs",
        "status": "running"
    }


@app.get("/api/health")
async def health_check():
    """健康检查"""
    return {
        "status": "healthy",
        "database": "connected" if db_pool.pool else "disconnected"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host=settings.API_HOST,
        port=settings.API_PORT,
        reload=settings.API_RELOAD
    )
