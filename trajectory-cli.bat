@echo off
REM CLI工具快捷方式

REM 激活虚拟环境 (如果存在)
if exist "%~dp0venv\Scripts\activate.bat" (
    call "%~dp0venv\Scripts\activate.bat"
)

REM 运行CLI
python "%~dp0cli\main.py" %*
