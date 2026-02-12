@echo off
REM 启动后端服务的便捷脚本

echo ========================================
echo 启动轨迹可视化后端服务
echo ========================================
echo.

REM 切换到backend目录
cd /d "%~dp0backend"

REM 激活虚拟环境 (如果存在)
if exist "%~dp0venv\Scripts\activate.bat" (
    echo 激活虚拟环境...
    call "%~dp0venv\Scripts\activate.bat"
)

REM 启动服务
echo 启动FastAPI服务...
python -m uvicorn api.main:app --reload --host 127.0.0.1 --port 8000

pause
