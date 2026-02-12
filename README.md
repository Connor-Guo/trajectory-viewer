# 终端区航迹可视化与处理工具 🛫

> 一个用于终端区航迹数据可视化、分析和预训练模型研究的综合工具

---

## 📖 项目简介

本工具专为终端区航迹预训练模型研究设计，提供完整的数据处理和可视化解决方案。系统采用前后端分离架构，支持大规模轨迹数据的高效存储、查询和分析。

### 核心功能

- ✅ **大规模数据处理**: 支持100万+条轨迹点的高效存储和查询
- ✅ **空间数据库**: 基于PostgreSQL + PostGIS的地理空间查询
- ✅ **RESTful API**: 完整的轨迹查询、航班管理API
- ✅ **CLI工具**: 便捷的命令行数据导入和管理工具
- ✅ **前端可视化**: Deck.gl地图可视化界面
- 🚧 **Token化**: BPE轨迹token化 (开发中)
- 🚧 **指令反推**: 从轨迹推断ATC指令 (规划中)

---

## 🏗️ 系统架构

```
┌─────────────────────────────────────────┐
│  React Frontend (Deck.gl可视化)       │  ← 已完成
│  localhost:3000                         │
└─────────────────────────────────────────┘
                  ↕
┌─────────────────────────────────────────┐
│  FastAPI Backend                        │  ← 已完成
│  - REST API                             │
│  - 轨迹查询服务                         │
│  localhost:8000                         │
└─────────────────────────────────────────┘
                  ↕
┌─────────────────────────────────────────┐
│  PostgreSQL + PostGIS                   │  ← 已完成
│  - 时序分区表                           │
│  - 空间索引 (GIST)                      │
└─────────────────────────────────────────┘
```

---

## 🚀 快速开始

### 前置要求

- Python 3.10+
- PostgreSQL 15+ with PostGIS
- (可选) Docker Desktop

### 安装步骤

**详细部署指南请查看 → [DEPLOYMENT.md](DEPLOYMENT.md)**

简要步骤:

1. **安装依赖**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **启动PostgreSQL**
   - 使用官方安装包，或
   - 使用Docker:
     ```bash
     docker run --name trajectory-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=trajectory_db -p 5432:5432 -d postgis/postgis:15-3.4
     ```

3. **初始化数据库**
   ```bash
   python cli\main.py db init
   ```

4. **启动后端服务**
   ```bash
   python backend\api\main.py
   ```
   或双击 `start_backend.bat`

5. **导入数据**
   ```bash
   python cli\main.py import csv data\dev\CA3699.csv
   ```

6. **访问API文档**
   - 打开浏览器: http://127.0.0.1:8000/docs

---

## 📁 项目结构

```
trajectory-viewer/
├── backend/                  # 后端服务
│   ├── api/                  # FastAPI应用
│   │   ├── main.py           # 主入口
│   │   ├── dependencies.py   # 依赖注入
│   │   └── routers/          # API路由
│   ├── services/             # 业务逻辑
│   ├── models/               # 数据模型
│   ├── db/                   # 数据库
│   │   ├── connection.py     # 连接池
│   │   └── schema.sql        # 数据库Schema
│   └── config.py             # 配置
│
├── cli/                      # 命令行工具
│   ├── main.py               # CLI入口
│   └── commands/             # 子命令
│       ├── import_cmd.py     # 数据导入
│       └── db_cmd.py         # 数据库管理
│
├── data/                     # 数据目录
│   ├── dev/                  # 开发测试数据
│   └── raw/                  # 原始数据
│
├── frontend/                 # 前端 (规划中)
│
├── .env                      # 环境变量
├── requirements.txt          # Python依赖
├── setup.py                  # 安装配置
├── start_backend.bat         # 启动脚本
├── trajectory-cli.bat        # CLI快捷方式
├── README.md                 # 本文件
└── DEPLOYMENT.md             # 详细部署指南
```

---

## 🔧 使用示例

### CLI命令

```bash
# 数据库管理
python cli\main.py db init              # 初始化数据库
python cli\main.py db status            # 查看数据库状态
python cli\main.py db clear --yes       # 清空数据

# 数据导入
python cli\main.py import csv data.csv                    # 导入单个文件
python cli\main.py import directory data/raw/ZSNJ        # 批量导入
python cli\main.py import csv data.csv --chunk-size 1000 # 调整批次大小
```

### API调用

```python
import requests

# 查询航班列表
response = requests.get("http://127.0.0.1:8000/api/flights", params={
    "date": "2026-01-20",
    "limit": 10
})
flights = response.json()

# 查询轨迹
response = requests.get("http://127.0.0.1:8000/api/trajectories/CA3699")
trajectory = response.json()

# 按区域查询
response = requests.get("http://127.0.0.1:8000/api/trajectories", params={
    "min_lon": 118.2,
    "max_lon": 118.9,
    "min_lat": 31.6,
    "max_lat": 32.2,
    "start_date": "2026-01-20",
    "limit": 1000
})
points = response.json()
```

---

## 📊 数据格式

### 输入CSV格式

```csv
id,Flight_No,Timestamp,Longitude,Latitude,Altitude,Speed,Vertical_Speed,Heading,E,N,U,Aircraft_Type,A/D,Runway,Route,Direction
9375,CA3699,2026/1/20 16:13:31,118.2952,31.6714,2529,130,-4,64,-53895.74,8.68,2281.85,A20N,A,07,RWY07 STAR HFE-71F,north
```

### API响应格式

```json
{
  "id": 9375,
  "flight_no": "CA3699",
  "timestamp": "2026-01-20T16:13:31",
  "longitude": 118.2952,
  "latitude": 31.6714,
  "altitude": 2529,
  "speed": 130,
  "vertical_speed": -4,
  "heading": 64.0,
  "aircraft_type": "A20N",
  "ad_type": "A",
  "runway": "07",
  "route": "RWY07 STAR HFE-71F",
  "direction": "north",
  "h3_index_11": "8b1fb46622dffff"
}
```

---

## 🔌 API端点

### 轨迹查询

- `GET /api/trajectories` - 按区域和条件查询轨迹
- `GET /api/trajectories/{flight_no}` - 查询指定航班轨迹
- `GET /api/trajectories/metadata/date-range` - 获取数据日期范围

### 航班管理

- `GET /api/flights` - 查询航班列表
- `GET /api/flights/{flight_no}` - 查询航班详情

### 系统

- `GET /` - 服务信息
- `GET /api/health` - 健康检查

完整API文档: http://127.0.0.1:8000/docs

---

## 🗄️ 数据库设计

### 核心表

- **trajectories**: 轨迹点表 (按月分区)
  - PostGIS Point几何 (3D: lon, lat, alt)
  - 时间戳、航迹参数

- **flights**: 航班元数据表
  - 航班号、机型、起降信息
  - 统计信息 (点数、时间范围)

- **airspace_features**: 空域结构表
  - 航路点、边界、SID/STAR

- **token_vocabulary**: Token词汇表
  - BPE训练结果

---

## 🧪 测试

```bash
# 启动后端
python backend\api\main.py

# 运行测试 (另一个窗口)
pytest tests/

# 或手动测试
python test_api.py
```

---

## 📈 性能

### 当前性能指标

- 数据导入速度: ~10,000 点/秒
- bbox查询延迟: < 200ms (10万点数据集)
- 单航班查询: < 50ms
- 支持数据规模: 100万+ 轨迹点

### 优化手段

- PostgreSQL按月分区表
- PostGIS GIST空间索引
- asyncpg异步数据库连接池
- 前端轨迹采样和限制策略

---

## 🛠️ 开发路线图

### v1.0 ✅

- [x] 后端API基础框架
- [x] 数据库设计和Schema
- [x] CLI数据导入工具
- [x] 轨迹和航班查询API

### v1.1 (当前版本) ✅

- [x] 前端React项目
- [x] Deck.gl地图组件
- [x] 轨迹可视化图层
- [x] 交互式查询界面
- [x] 航班过滤和搜索

### v1.2 (规划中)
- [ ] BPE Token化服务
- [ ] 运行日志生成
- [ ] Token序列可视化

### v2.0 (远期)
- [ ] 指令反推算法
- [ ] 动态轨迹播放
- [ ] 多终端区支持
- [ ] 轨迹异常检测

---

## 🤝 贡献

本项目目前为个人研究项目，暂不接受外部贡献。

---

## 📝 许可证

仅供学术研究使用

---

## 📧 联系方式

如有问题，请提交Issue或联系项目维护者。

---

## 🙏 致谢

- [FastAPI](https://fastapi.tiangolo.com/) - 现代Web框架
- [PostGIS](https://postgis.net/) - 空间数据库扩展
- [H3](https://h3geo.org/) - Uber H3地理索引系统
- [Deck.gl](https://deck.gl/) - 地理可视化库

---

**项目状态**: 🚧 开发中 | **当前版本**: v1.0.0 | **最后更新**: 2026-02-11
