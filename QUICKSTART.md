# 快速开始指南 ⚡

> 5分钟快速体验轨迹可视化系统

---

## 前提条件

✅ Python 3.10+ 已安装
✅ 已有运行中的 PostgreSQL + PostGIS (或Docker)

---

## 步骤1: 安装依赖 (1分钟)

```bash
cd c:\Users\10507\Projects\trajectory-viewer
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

---

## 步骤2: 启动数据库 (30秒)

### Docker方式 (推荐)

```bash
docker run --name trajectory-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=trajectory_db -p 5432:5432 -d postgis/postgis:15-3.4
```

### 或使用已安装的PostgreSQL

确保服务正在运行，并创建数据库 `trajectory_db`

---

## 步骤3: 初始化数据库 (30秒)

```bash
python cli\main.py db init
```

看到 "✓ 数据库Schema初始化完成!" 即成功

---

## 步骤4: 启动后端 (10秒)

**新开一个命令提示符窗口**:

```bash
cd c:\Users\10507\Projects\trajectory-viewer
venv\Scripts\activate
python backend\api\main.py
```

或双击 `start_backend.bat`

看到 "✓ API地址: http://127.0.0.1:8000" 即成功

---

## 步骤5: 导入测试数据 (30秒)

**再开一个命令提示符窗口**:

```bash
cd c:\Users\10507\Projects\trajectory-viewer
venv\Scripts\activate
python cli\main.py import csv data\dev\CA3699.csv
```

看到 "✓ 导入完成!" 即成功

---

## 步骤6: 测试API (30秒)

### 方式A: 使用浏览器

打开: http://127.0.0.1:8000/docs

尝试 `GET /api/flights` 接口

### 方式B: 使用测试脚本

```bash
python test_api.py
```

---

## 🎉 完成!

现在你可以:

1. **浏览API文档**: http://127.0.0.1:8000/docs
2. **查询航班**: http://127.0.0.1:8000/api/flights
3. **查看轨迹**: http://127.0.0.1:8000/api/trajectories/CA3699
4. **导入更多数据**:
   ```bash
   python cli\main.py import directory data\raw\ZSNJ
   ```

---

## 常见问题

### Q: 数据库连接失败?

**Docker用户**:
```bash
docker start trajectory-postgres
```

**PostgreSQL用户**:
- 检查服务是否运行 (services.msc)
- 检查 `.env` 文件中的密码

### Q: 端口8000被占用?

修改 `.env` 中的 `API_PORT=8001`

### Q: 需要更多帮助?

查看详细文档: [DEPLOYMENT.md](DEPLOYMENT.md)

---

**祝你使用愉快! 🚀**
