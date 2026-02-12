"""
安装脚本
让CLI工具可以全局使用
"""
from setuptools import setup, find_packages

setup(
    name="trajectory-viewer",
    version="1.0.0",
    description="终端区航迹可视化与处理工具",
    author="Your Name",
    packages=find_packages(),
    include_package_data=True,
    install_requires=[
        line.strip()
        for line in open('requirements.txt')
        if line.strip() and not line.startswith('#')
    ],
    entry_points={
        'console_scripts': [
            'trajectory-cli=cli.main:app',
        ],
    },
    python_requires='>=3.8',
)
