# 轨迹可视化系统 - 详细部署指南

> **适用人群**: 编程初学者 / Python新手
> **操作系统**: Windows 10/11
> **预计用时**: 30-60分钟

---

## 📋 目录

1. [安装前置软件](#1-安装前置软件)
2. [安装Python依赖](#2-安装python依赖)
3. [安装和配置PostgreSQL](#3-安装和配置postgresql)
4. [初始化数据库](#4-初始化数据库)
5. [启动后端服务](#5-启动后端服务)
6. [导入轨迹数据](#6-导入轨迹数据)
7. [测试API](#7-测试api)
8. [常见问题](#8-常见问题)

---

## 1. 安装前置软件

### 1.1 安装Python 3.10+

1. **下载Python**
   - 访问: https://www.python.org/downloads/
   - 下载 Python 3.10 或更高版本 (推荐 3.11)
   - 选择 "Windows installer (64-bit)"

2. **安装Python**
   - 运行下载的安装程序
   - ⚠️ **重要**: 勾选 "Add Python to PATH" (添加到环境变量)
   - 选择 "Install Now"

3. **验证安装**
   - 按 `Win + R` 打开运行对话框
   - 输入 `cmd` 打开命令提示符
   - 输入以下命令:
     ```bash
     python --version
     ```
   - 应该显示类似: `Python 3.11.x`

### 1.2 安装PostgreSQL + PostGIS

#### 方式A: 使用PostgreSQL官方安装包 (推荐给初学者)

1. **下载PostgreSQL**
   - 访问: https://www.postgresql.org/download/windows/
   - 下载 PostgreSQL 15.x for Windows
   - 或者直接访问: https://www.enterprisedb.com/downloads/postgres-postgresql-downloads

2. **安装PostgreSQL**
   - 运行安装程序
   - 安装路径: 使用默认路径 `C:\Program Files\PostgreSQL\15`
   - 密码设置: 设置postgres用户的密码 (例如: `postgres`)
     - ⚠️ **记住这个密码，后面会用到**
   - 端口: 使用默认 `5432`
   - 区域设置: 选择 `Chinese, China` 或 `[Default locale]`
   - 完成安装后，**勾选** "Stack Builder" (用于安装PostGIS扩展)

3. **安装PostGIS扩展**
   - Stack Builder会自动打开
   - 选择已安装的PostgreSQL 15
   - 展开 "Spatial Extensions" 选项
   - 勾选 "PostGIS x.x Bundle for PostgreSQL 15"
   - 点击 "Next" 安装
   - 安装完成后关闭Stack Builder

4. **验证安装**
   - 打开命令提示符
   - 测试连接PostgreSQL:
     ```bash
     psql -U postgres -c "SELECT version();"
     ```
   - 输入密码 (你设置的postgres密码)
   - 应该显示PostgreSQL版本信息

5. **继续阅读** → [跳转到第2节: 安装Python依赖](#2-安装python依赖)

#### 方式B: 使用Docker (推荐给熟悉Docker的用户)

1. **安装Docker Desktop**
   - 访问: https://www.docker.com/products/docker-desktop/
   - 下载并安装Docker Desktop for Windows
   - 安装完成后重启电脑
   - 启动Docker Desktop，等待其完全启动 (右下角图标显示绿色)

2. **启动PostgreSQL容器**

   打开命令提示符或PowerShell，运行:

   ```bash
   docker run --name trajectory-postgres ^
     -e POSTGRES_PASSWORD=postgres ^
     -e POSTGRES_DB=trajectory_db ^
     -p 5432:5432 ^
     -d postgis/postgis:15-3.4
   ```

   **命令说明**:
   - `--name trajectory-postgres`: 容器名称
   - `-e POSTGRES_PASSWORD=postgres`: 设置密码为 postgres
   - `-e POSTGRES_DB=trajectory_db`: 自动创建数据库 trajectory_db
   - `-p 5432:5432`: 映射端口 (宿主机:容器)
   - `-d`: 后台运行
   - `postgis/postgis:15-3.4`: 镜像名称 (已包含PostGIS扩展)

3. **验证容器运行**

   ```bash
   docker ps
   ```

   应该看到一个名为 `trajectory-postgres` 的容器，状态为 `Up`

4. **测试数据库连接**

   ```bash
   docker exec -it trajectory-postgres psql -U postgres -d trajectory_db -c "SELECT version();"
   ```

   应该显示PostgreSQL版本信息

5. **配置环境变量**

   Docker方式下，`.env` 文件配置如下:

   ```env
   DATABASE_HOST=localhost
   DATABASE_PORT=5432
   DATABASE_NAME=trajectory_db
   DATABASE_USER=postgres
   DATABASE_PASSWORD=postgres
   ```

   ⚠️ 如果你修改了密码，请相应修改 `DATABASE_PASSWORD`

6. **Docker常用管理命令**

   ```bash
   # 查看容器状态
   docker ps -a

   # 启动容器 (如果停止了)
   docker start trajectory-postgres

   # 停止容器
   docker stop trajectory-postgres

   # 查看容器日志
   docker logs trajectory-postgres

   # 进入容器的PostgreSQL命令行
   docker exec -it trajectory-postgres psql -U postgres -d trajectory_db

   # 重启容器
   docker restart trajectory-postgres

   # 删除容器 (会丢失数据!)
   docker rm -f trajectory-postgres
   ```

7. **数据持久化 (可选)**

   上述命令创建的容器，数据存储在Docker内部卷中。如果需要数据持久化到本地目录:

   ```bash
   # 先删除旧容器 (如果已创建)
   docker rm -f trajectory-postgres

   # 创建带数据卷的容器
   docker run --name trajectory-postgres ^
     -e POSTGRES_PASSWORD=postgres ^
     -e POSTGRES_DB=trajectory_db ^
     -p 5432:5432 ^
     -v C:\trajectory-data:/var/lib/postgresql/data ^
     -d postgis/postgis:15-3.4
   ```

   这样数据会保存到 `C:\trajectory-data` 目录

8. **继续阅读** → [跳转到第2节: 安装Python依赖](#2-安装python依赖)

---

## 2. 安装Python依赖

### 2.1 创建虚拟环境 (推荐)

虚拟环境可以隔离项目依赖，避免与其他Python项目冲突。

1. **打开命令提示符**
   - 按 `Win + R`，输入 `cmd`，按回车

2. **进入项目目录**
   ```bash
   cd c:\Users\10507\Projects\trajectory-viewer
   ```

3. **创建虚拟环境**
   ```bash
   python -m venv venv
   ```
   - 这会创建一个名为 `venv` 的文件夹

4. **激活虚拟环境**
   ```bash
   venv\Scripts\activate
   ```
   - 成功后，命令提示符前面会显示 `(venv)`

### 2.2 安装依赖包

```bash
pip install -r requirements.txt
```

这会安装所有必需的Python包，包括:
- FastAPI (Web框架)
- asyncpg (异步数据库驱动)
- pandas (数据处理)
- h3 (地理编码，用于数据导入和token化)
- 等等...

⏱️ 预计用时: 3-5分钟

---

## 3. 安装和配置PostgreSQL

### 如果使用Docker方式

**Docker用户请注意**: PostGIS扩展已经包含在Docker镜像中，**无需手动创建扩展**。

1. **验证数据库和扩展**

   ```bash
   docker exec -it trajectory-postgres psql -U postgres -d trajectory_db
   ```

   进入PostgreSQL命令行后，输入:

   ```sql
   -- 列出所有扩展
   \dx

   -- 应该看到postgis扩展已安装
   -- 如果没有，手动创建:
   CREATE EXTENSION IF NOT EXISTS postgis;

   -- 验证PostGIS版本
   SELECT PostGIS_version();

   -- 退出
   \q
   ```

2. **跳转到第4节**: [初始化数据库](#4-初始化数据库)

### 如果使用PostgreSQL官方安装包

1. **打开pgAdmin 4**
   - 在开始菜单搜索 "pgAdmin"
   - 双击打开
   - 输入你设置的postgres密码

2. **创建数据库**
   - 在左侧树形菜单中，展开 "Servers" → "PostgreSQL 15"
   - 右键点击 "Databases"
   - 选择 "Create" → "Database..."
   - 数据库名称: `trajectory_db`
   - Owner: `postgres`
   - 点击 "Save"

3. **启用PostGIS扩展**
   - 点击新创建的 `trajectory_db` 数据库
   - 顶部菜单选择 "Tools" → "Query Tool"
   - 在查询窗口输入:
     ```sql
     CREATE EXTENSION postgis;
     ```
   - 点击 "Execute" (或按 F5)
   - 应该显示: "CREATE EXTENSION"

### 配置环境变量

项目根目录下已经有一个 `.env` 文件，检查其中的配置:

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=trajectory_db
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
```

⚠️ **如果你的postgres密码不是 `postgres`，请修改 `DATABASE_PASSWORD` 的值**

---

## 4. 初始化数据库

### 4.1 使用CLI工具初始化

确保虚拟环境已激活 (命令提示符前面有 `(venv)`):

```bash
python cli\main.py db init
```

或者使用快捷脚本:

```bash
trajectory-cli.bat db init
```

**预期输出**:

```
初始化数据库Schema...

执行SQL脚本...

===========================================
数据库Schema创建完成!
已创建表: trajectories (按月分区), flights, airspace_features, token_vocabulary, trajectory_tokens
已创建视图: trajectory_points_view
===========================================

✓ 数据库Schema初始化完成!
```

### 4.2 验证数据库结构 (可选)

#### Docker用户:

```bash
docker exec -it trajectory-postgres psql -U postgres -d trajectory_db -c "\dt"
```

#### pgAdmin用户:

在Query Tool中执行:

```sql
-- 查看所有表
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';
```

应该能看到以下表:
- `trajectories`
- `flights`
- `airspace_features`
- `token_vocabulary`
- `trajectory_tokens`

---

## 5. 启动后端服务

### 5.1 使用便捷脚本启动

双击项目根目录下的 `start_backend.bat` 文件

或者在命令提示符中:

```bash
start_backend.bat
```

### 5.2 手动启动

如果脚本无法运行，可以手动启动:

```bash
cd backend
python -m uvicorn api.main:app --reload --host 127.0.0.1 --port 8000
```

**预期输出**:

```
==================================================
🚀 正在启动轨迹可视化后端服务...
==================================================
✓ 数据库连接池已创建 (min=5, max=20)
✓ 数据库: localhost:5432/trajectory_db
✓ API地址: http://127.0.0.1:8000
✓ API文档: http://127.0.0.1:8000/docs
==================================================
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### 5.3 测试服务

打开浏览器，访问以下地址:

1. **API根路径**: http://127.0.0.1:8000
   - 应该显示:
     ```json
     {
       "message": "轨迹可视化API服务",
       "version": "1.0.0",
       "docs": "/docs",
       "status": "running"
     }
     ```

2. **API文档** (Swagger UI): http://127.0.0.1:8000/docs
   - 可以在这里交互式测试所有API

3. **健康检查**: http://127.0.0.1:8000/api/health
   - 应该显示:
     ```json
     {
       "status": "healthy",
       "database": "connected"
     }
     ```

✅ 如果以上都正常，说明后端服务运行成功!

---

## 6. 导入轨迹数据

### 6.1 查看已有数据

项目中已经有一些示例数据:

```
data/
├── dev/
│   └── CA3699.csv       (单个航班的数据，用于测试)
└── raw/
    └── ZSNJ/            (南京终端区数据)
        ├── 20260120_arr_traj.csv
        ├── 20260120_dep_traj.csv
        ├── 20260121_arr_traj.csv
        └── ...
```

### 6.2 导入单个文件

**打开新的命令提示符窗口** (保持后端服务运行):

```bash
cd c:\Users\10507\Projects\trajectory-viewer
venv\Scripts\activate
python cli\main.py import csv data\dev\CA3699.csv
```

或使用快捷脚本:

```bash
trajectory-cli.bat import csv data\dev\CA3699.csv
```

**预期输出**:

```
开始导入轨迹数据
文件: data\dev\CA3699.csv
终端区: ZSNJ
批次大小: 5000

总行数: 1,234

导入中... ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ 100% 0:00:05

更新航班元数据...

✓ 导入完成!
导入轨迹点: 1,234 条
涉及航班: 1 个
```

### 6.3 批量导入目录

导入整个目录的所有CSV文件:

```bash
python cli\main.py import directory data\raw\ZSNJ
```

**可选参数**:
- `--pattern`: 文件匹配模式 (默认: `*.csv`)
- `--terminal`: 终端区代码 (默认: `ZSNJ`)

示例 - 只导入到达航班数据:

```bash
python cli\main.py import directory data\raw\ZSNJ --pattern "*_arr_*.csv"
```

⏱️ 导入时间取决于数据量:
- 1万条数据: 约10-20秒
- 10万条数据: 约1-2分钟
- 100万条数据: 约10-15分钟

### 6.4 查看数据库状态

```bash
python cli\main.py db status
```

**预期输出**:

```
数据库状态

轨迹点数量: 150,234
航班数量: 45
日期范围: 2026-01-20 至 2026-01-26

表大小:
  trajectories: 25 MB
  flights: 128 kB

分区详情:
   trajectories_2026_01: 141 MB (409,588 条)
```

---

## 7. 测试API

### 7.1 使用Swagger UI测试

1. 访问: http://127.0.0.1:8000/docs

2. **测试轨迹查询**:
   - 展开 `GET /api/trajectories`
   - 点击 "Try it out"
   - 填写参数:
     - `min_lon`: 118.2
     - `max_lon`: 118.9
     - `min_lat`: 31.6
     - `max_lat`: 32.2
     - `start_date`: 2026-01-20
     - `limit`: 100
   - 点击 "Execute"
   - 查看返回结果

3. **测试航班查询**:
   - 展开 `GET /api/flights`
   - 点击 "Try it out"
   - 填写参数:
     - `date`: 2026-01-20
     - `limit`: 10
   - 点击 "Execute"

### 7.2 使用浏览器直接访问

查询航班CA3699的轨迹:

```
http://127.0.0.1:8000/api/trajectories/CA3699?start_time=2026-01-20T00:00:00&end_time=2026-01-20T23:59:59
```

查询某个区域的轨迹:

```
http://127.0.0.1:8000/api/trajectories?min_lon=118.2&max_lon=118.9&min_lat=31.6&max_lat=32.2&limit=10
```

### 7.3 使用Python测试

创建测试脚本 `test_api.py`:

```python
import requests

# 查询航班列表
response = requests.get("http://127.0.0.1:8000/api/flights", params={
    "date": "2026-01-20",
    "limit": 5
})

flights = response.json()
print(f"找到 {len(flights)} 个航班:")
for flight in flights:
    print(f"  - {flight['flight_no']}: {flight['point_count']} 个轨迹点")

# 查询第一个航班的轨迹
if flights:
    flight_no = flights[0]['flight_no']
    response = requests.get(f"http://127.0.0.1:8000/api/trajectories/{flight_no}")
    points = response.json()
    print(f"\n航班 {flight_no} 的轨迹点数: {len(points)}")
```

运行:

```bash
python test_api.py
```

---

## 8. 常见问题

### Q1: 启动后端时报错 "ModuleNotFoundError: No module named 'fastapi'"

**原因**: Python依赖未安装或虚拟环境未激活

**解决**:
```bash
cd c:\Users\10507\Projects\trajectory-viewer
venv\Scripts\activate
pip install -r requirements.txt
```

### Q2: 数据库连接失败 "could not connect to server"

#### 官方安装包方式:

**原因**: PostgreSQL服务未启动

**解决**:
1. 按 `Win + R`，输入 `services.msc`
2. 找到 "postgresql-x64-15" 服务
3. 右键点击，选择 "启动"

#### Docker方式:

**原因**: Docker容器未运行

**解决**:
```bash
# 检查容器状态
docker ps -a

# 如果容器停止了，启动它
docker start trajectory-postgres

# 查看容器日志
docker logs trajectory-postgres
```

### Q3: PostGIS扩展创建失败

#### 官方安装包方式:

**原因**: PostGIS未正确安装

**解决**:
1. 重新运行PostgreSQL的Stack Builder
2. 安装PostGIS Bundle
3. 在pgAdmin中执行: `CREATE EXTENSION postgis;`

#### Docker方式:

**原因**: 使用了错误的Docker镜像

**解决**:
- 确保使用 `postgis/postgis:15-3.4` 镜像，而非普通的 `postgres:15` 镜像
- 如果使用了错误镜像，需要删除容器重新创建:
  ```bash
  docker rm -f trajectory-postgres
  docker run --name trajectory-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=trajectory_db -p 5432:5432 -d postgis/postgis:15-3.4
  ```

### Q4: 导入数据时报错 "psycopg2.errors.UndefinedTable"

**原因**: 数据库Schema未初始化

**解决**:
```bash
python cli\main.py db init
```

### Q5: H3相关错误 "ModuleNotFoundError: No module named 'h3'"

**原因**: h3库未安装或需要特定版本

**解决**:
```bash
pip install h3==3.7.6
```

### Q6: 端口5432被占用 (PostgreSQL端口冲突)

**现象**: Docker容器启动失败，提示端口已被占用

**原因**: 本机已经安装了PostgreSQL服务，占用了5432端口

**解决方案A** - 停止本机PostgreSQL服务:
```bash
net stop postgresql-x64-15
```

**解决方案B** - 使用不同端口:
```bash
# 删除旧容器
docker rm -f trajectory-postgres

# 使用5433端口
docker run --name trajectory-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=trajectory_db -p 5433:5432 -d postgis/postgis:15-3.4

# 修改.env文件
# DATABASE_PORT=5433
```

### Q7: 端口8000被占用

**错误**: "OSError: [WinError 10048] Only one usage of each socket address"

**解决**:
- 方法1: 找到占用端口的程序并关闭
  ```bash
  netstat -ano | findstr :8000
  taskkill /PID <进程ID> /F
  ```

- 方法2: 使用其他端口
  - 修改 `.env` 文件中的 `API_PORT`
  - 或启动时指定端口:
    ```bash
    python -m uvicorn api.main:app --port 8001
    ```

### Q8: CSV导入编码错误

**错误**: "UnicodeDecodeError: 'utf-8' codec can't decode"

**解决**:
- 确保CSV文件编码为UTF-8
- 使用记事本打开CSV，选择"另存为"，编码选择"UTF-8"
- 或使用Excel打开后重新保存为CSV (UTF-8)

### Q9: 内存不足

**现象**: 导入大文件时程序崩溃

**解决**:
- 减小批次大小:
  ```bash
  python cli\main.py import csv data.csv --chunk-size 1000
  ```
- 或分批导入多个小文件

### Q10: Docker相关问题

#### Docker Desktop无法启动

**解决**:
1. 确保已启用Windows的Hyper-V或WSL2功能
2. 重启Docker Desktop
3. 查看Docker Desktop的设置和日志

#### 容器无法访问网络

**解决**:
- 检查Docker Desktop的网络设置
- 重启Docker Desktop
- 重新创建容器

#### 数据丢失 (容器删除后)

**预防**:
- 使用数据卷挂载 (参考第1.2节方式B第7步)
- 定期备份数据:
  ```bash
  docker exec trajectory-postgres pg_dump -U postgres trajectory_db > backup.sql
  ```

---

## 9. CLI命令参考

### 数据库管理

```bash
# 初始化数据库
python cli\main.py db init

# 查看数据库状态
python cli\main.py db status

# 清空所有数据 (危险操作!)
python cli\main.py db clear --yes
```

### 数据导入

```bash
# 导入单个CSV文件
python cli\main.py import csv <文件路径>

# 导入单个文件 (指定终端区)
python cli\main.py import csv data.csv --terminal ZSNJ

# 批量导入目录
python cli\main.py import directory <目录路径>

# 批量导入 (指定文件模式)
python cli\main.py import directory data/raw/ZSNJ --pattern "*_arr_*.csv"

# 调整批次大小
python cli\main.py import csv data.csv --chunk-size 10000
```

### 查看帮助

```bash
# 查看所有命令
python cli\main.py --help

# 查看导入命令帮助
python cli\main.py import --help

# 查看数据库命令帮助
python cli\main.py db --help
```

---

## 10. Docker管理命令速查表

```bash
# 查看所有容器
docker ps -a

# 启动容器
docker start trajectory-postgres

# 停止容器
docker stop trajectory-postgres

# 重启容器
docker restart trajectory-postgres

# 查看容器日志
docker logs trajectory-postgres
docker logs -f trajectory-postgres  # 持续跟踪日志

# 进入容器shell
docker exec -it trajectory-postgres bash

# 进入PostgreSQL命令行
docker exec -it trajectory-postgres psql -U postgres -d trajectory_db

# 查看容器资源使用
docker stats trajectory-postgres

# 删除容器 (会丢失数据!)
docker rm -f trajectory-postgres

# 数据备份
docker exec trajectory-postgres pg_dump -U postgres trajectory_db > backup_$(date +%Y%m%d).sql

# 数据恢复
docker exec -i trajectory-postgres psql -U postgres trajectory_db < backup.sql

# 查看容器详细信息
docker inspect trajectory-postgres
```

---

## 11. 下一步

现在你已经完成了后端部署，可以:

1. ✅ **通过API文档交互**: http://127.0.0.1:8000/docs
2. ✅ **编写Python脚本**: 使用requests库调用API进行数据分析
3. ⏳ **等待前端开发**: 前端地图可视化界面正在开发中
4. ⏳ **学习API使用**: 阅读API文档，了解查询参数和返回格式

---

## 📞 获取帮助

如果遇到问题:

1. 检查本文档的"常见问题"部分
2. 查看日志输出中的错误信息
3. 确认PostgreSQL/Docker服务正在运行
4. 确认虚拟环境已激活
5. 确认所有依赖已安装

**Docker用户额外检查**:
- 运行 `docker ps` 确认容器在运行
- 运行 `docker logs trajectory-postgres` 查看容器日志
- 确认端口5432未被占用

---

**祝你使用愉快! 🎉**
