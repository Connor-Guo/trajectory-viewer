"""
CLI主程序
用于数据导入、导出、数据库管理等操作
"""
import typer
from rich.console import Console
from rich.progress import Progress, SpinnerColumn, TextColumn
import sys
import os

# 添加项目根目录到Python路径
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

from cli.commands import import_cmd, db_cmd

app = typer.Typer(
    name="trajectory-cli",
    help="终端区航迹数据处理命令行工具",
    add_completion=False
)

console = Console()

# 添加子命令
app.add_typer(import_cmd.app, name="import", help="数据导入")
app.add_typer(db_cmd.app, name="db", help="数据库管理")


@app.command()
def version():
    """显示版本信息"""
    console.print("轨迹可视化CLI v1.0.0", style="bold green")


if __name__ == "__main__":
    app()
