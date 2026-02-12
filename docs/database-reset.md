# 数据库重建和去重指南

## 问题说明

如果数据被导入了多次，导致数据库中存在重复数据（每个轨迹点存储了多次），可以使用以下方法解决。

## 方案一：删除重复数据（推荐，快速）

如果只是想删除现有的重复数据，不需要重建整个数据库：

```bash
# 进入项目目录
cd c:/Users/10507/Projects/trajectory-viewer

# 检查并删除重复数据
python -m cli.main db deduplicate
```

这个命令会：
1. 检查数据库中的重复记录
2. 显示重复数据的统计信息
3. 询问确认后删除重复记录（保留ID最小的那条）

## 方案二：完全重建数据库（彻底清理）

如果想要完全重建数据库（删除所有数据并重新创建表结构）：

```bash
# 进入项目目录
cd c:/Users/10507/Projects/trajectory-viewer

# 重置数据库（会删除所有数据！）
python -m cli.main db reset
```

这个命令会：
1. 断开所有数据库连接
2. 删除整个数据库
3. 重新创建数据库
4. 执行schema.sql创建所有表结构

**警告：此操作会删除所有数据，包括已导入的所有轨迹数据！**

## 重新导入数据（带自动去重）

数据库重建后，重新导入CSV数据：

```bash
# 导入单个文件
python -m cli.main import csv data/raw/ZSNJ/20260120_arr_traj.csv

# 批量导入整个目录
python -m cli.main import directory data/raw/ZSNJ
```

**现在导入过程会自动去重：**
- 使用临时表进行数据清洗
- 根据 `(flight_no, timestamp, date)` 组合去重
- 即使CSV中有重复数据，也只会插入一次
- 数据库层面有唯一约束，防止重复插入

## 查看数据库统计信息

检查数据库是否正常：

```bash
# 显示统计信息
python -m cli.main db stats
```

会显示：
- 轨迹点总数
- 航班总数
- 日期范围
- 每日轨迹点统计

## 数据库改进

在新的schema中添加了：

```sql
-- 唯一约束：防止重复数据
UNIQUE (flight_no, timestamp, date)
```

这确保了同一航班在同一时刻的轨迹点只能存储一次。

## 示例工作流程

### 场景1：发现了重复数据

```bash
# 1. 先查看统计信息
python -m cli.main db stats

# 2. 删除重复数据
python -m cli.main db deduplicate

# 3. 再次查看统计信息确认
python -m cli.main db stats
```

### 场景2：想要完全重新开始

```bash
# 1. 重置数据库
python -m cli.main db reset

# 2. 重新导入数据
python -m cli.main import directory data/raw/ZSNJ

# 3. 查看导入结果
python -m cli.main db stats
```

## 注意事项

1. **数据备份**：执行 `db reset` 前确保不需要现有数据，或已做好备份
2. **数据库连接**：重置数据库时会断开所有连接，确保后端服务已停止
3. **去重策略**：保留ID最小的记录（即最早导入的那条）
4. **性能考虑**：大数据量去重可能需要较长时间，请耐心等待

## 命令速查表

| 命令 | 说明 |
|------|------|
| `python -m cli.main db reset` | 删除并重建数据库 |
| `python -m cli.main db deduplicate` | 删除重复数据 |
| `python -m cli.main db stats` | 查看数据库统计 |
| `python -m cli.main import csv <file>` | 导入单个CSV文件 |
| `python -m cli.main import directory <dir>` | 批量导入目录 |
