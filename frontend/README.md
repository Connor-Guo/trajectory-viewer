# 终端区航迹可视化系统 - 前端

基于 React + TypeScript + Deck.gl 的高性能航迹可视化前端应用。

## 📦 技术栈

- **React 18.2** - UI框架
- **TypeScript 5.0+** - 类型安全
- **Vite 5.0** - 构建工具（快速热更新）
- **Deck.gl 8.9+** - WebGL地图可视化引擎
- **Ant Design 5.x** - UI组件库
- **Zustand 4.x** - 轻量级状态管理
- **TanStack Query v5** - 数据获取和缓存
- **Axios** - HTTP客户端

## 🚀 快速开始

### 前置要求

- Node.js 18.x 或更高版本
- npm 9.x 或更高版本

### 安装依赖

```bash
cd frontend
npm install
```

### 启动开发服务器

```bash
npm run dev
```

访问：http://localhost:5173

### 构建生产版本

```bash
npm run build
```

构建产物在 `dist/` 目录。

### 预览生产构建

```bash
npm run preview
```

## 📁 项目结构

```
frontend/
├── src/
│   ├── main.tsx                    # 应用入口
│   ├── App.tsx                     # 根组件
│   │
│   ├── api/                        # API客户端
│   │   ├── client.ts              # Axios配置和拦截器
│   │   ├── trajectories.ts        # 轨迹API
│   │   └── flights.ts             # 航班API
│   │
│   ├── components/                 # React组件
│   │   ├── Layout/                # 布局组件
│   │   │   ├── AppLayout.tsx     # 三栏主布局
│   │   │   └── AppLayout.css
│   │   │
│   │   ├── MapView/               # 地图视图
│   │   │   ├── MapView.tsx       # 主地图组件
│   │   │   ├── MapView.css
│   │   │   └── layers/           # Deck.gl图层
│   │   │
│   │   ├── ControlPanel/          # 控制面板（开发中）
│   │   ├── InfoPanel/             # 信息面板（开发中）
│   │   └── common/                # 通用组件（开发中）
│   │
│   ├── stores/                    # Zustand状态管理
│   │   ├── useMapStore.ts        # 地图状态（视口、边界框）
│   │   ├── useFilterStore.ts     # 过滤器状态
│   │   └── useSelectionStore.ts  # 选择状态
│   │
│   ├── hooks/                     # 自定义Hooks
│   │   ├── useDebounce.ts        # 防抖Hook
│   │   └── useTrajectories.ts    # 轨迹数据Hook
│   │
│   ├── types/                     # TypeScript类型定义
│   │   ├── trajectory.ts         # 轨迹类型
│   │   ├── flight.ts             # 航班类型
│   │   ├── map.ts                # 地图类型
│   │   └── api.ts                # API类型
│   │
│   ├── utils/                     # 工具函数
│   │   ├── colors.ts             # 颜色映射
│   │   └── bbox.ts               # 边界框计算
│   │
│   └── styles/                    # 全局样式
│       ├── index.css             # 全局CSS
│       └── App.css               # App样式
│
├── .env.development               # 开发环境变量
├── package.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## 🎯 已实现功能

### ✅ 基础框架
- [x] React + TypeScript + Vite项目搭建
- [x] 开发环境配置和热更新
- [x] TypeScript类型系统完整定义
- [x] 三栏响应式布局

### ✅ 地图系统
- [x] Deck.gl地图引擎集成
- [x] OpenStreetMap底图（Carto瓦片）
- [x] 地图交互（缩放、平移）
- [x] 视口状态管理（Zustand）
- [x] 边界框自动计算

### ✅ 状态管理
- [x] 地图状态（viewState, bbox）
- [x] 过滤器状态（日期、航班号、机型等）
- [x] 选择状态（选中航班、悬停点）

### ✅ API客户端
- [x] Axios HTTP客户端配置
- [x] 请求/响应拦截器
- [x] 错误处理和友好提示
- [x] 轨迹查询API封装
- [x] 航班查询API封装

### ✅ 工具系统
- [x] 颜色映射（高度→颜色、热力图等）
- [x] 边界框计算（WebMercatorViewport）
- [x] 防抖Hook

### ✅ 数据可视化

- [x] 轨迹点可视化（ScatterplotLayer）
- [x] 轨迹路径可视化（PathLayer）
- [x] 轨迹采样优化
- [x] 点击交互和高亮
- [x] 控制面板（过滤器UI）
- [x] 信息面板（航班详情、轨迹列表）

## 🚧 开发中功能

### 待实现

- [ ] 轨迹播放功能
- [ ] 轨迹动画（时间回放）
- [ ] 更多过滤选项（速度、垂直速度等）
- [ ] 轨迹对比功能

## ⚙️ 环境配置

### .env.development

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
VITE_MAP_INITIAL_LON=118.5
VITE_MAP_INITIAL_LAT=31.9
VITE_MAP_INITIAL_ZOOM=10
```

- `VITE_API_BASE_URL`: 后端API地址
- `VITE_MAP_INITIAL_LON`: 地图初始经度
- `VITE_MAP_INITIAL_LAT`: 地图初始纬度
- `VITE_MAP_INITIAL_ZOOM`: 地图初始缩放级别

## 🎨 核心概念

### 轨迹采样策略

为了保证性能，系统对轨迹点进行智能采样：

- **点数间隔**: 每隔20个点采样一次
- **时间间隔**: 每隔20秒采样一次
- **采样规则**: 满足任一条件即采样（OR逻辑）
- **端点保护**: 始终保留首尾点，确保轨迹完整性

### 航班显示限制

- **最大显示航班数**: 50条（可在代码中调整）
- **选中航班优先**: 选中的航班始终显示
- **超限提示**: 当航班数超过限制时显示提示信息

### 状态管理架构

使用 Zustand 实现轻量级状态管理：

- **useMapStore**: 地图视口状态、边界框
- **useFilterStore**: 用户过滤条件
- **useSelectionStore**: 选中的航班和轨迹点

### 颜色映射规则

- **高度映射**: 蓝（低空）→ 绿 → 黄 → 橙 → 红（高空）
- **热力图**: 灰（无数据）→ 浅黄 → 橙黄 → 橙 → 红橙 → 深红（高密度）

## 🔧 开发指南

### 添加新的API端点

1. 在 `src/types/` 中定义类型
2. 在 `src/api/` 中添加API函数
3. 在 `src/hooks/` 中创建React Query Hook

示例：

```typescript
// types/example.ts
export interface ExampleData {
  id: number;
  name: string;
}

// api/example.ts
export const fetchExample = async (): Promise<ExampleData[]> => {
  const response = await apiClient.get<ExampleData[]>('/api/example');
  return response.data;
};

// hooks/useExample.ts
export const useExample = () => {
  return useQuery({
    queryKey: ['example'],
    queryFn: fetchExample,
  });
};
```

### 添加新的Deck.gl图层

在 `src/components/MapView/layers/` 中创建图层组件：

```typescript
// layers/ExampleLayer.tsx
import { ScatterplotLayer } from '@deck.gl/layers';

export const createExampleLayer = (data: any[]) => {
  return new ScatterplotLayer({
    id: 'example-layer',
    data,
    getPosition: (d) => [d.longitude, d.latitude],
    getRadius: 50,
    getFillColor: [255, 0, 0],
  });
};
```

### 调试技巧

1. **查看地图状态**: 左上角显示实时缩放级别和坐标
2. **React DevTools**: 安装浏览器扩展查看组件树
3. **Network标签**: 查看API请求和响应
4. **Console**: 所有API错误都会输出到控制台

## 📚 相关文档

- [Deck.gl官方文档](https://deck.gl/docs)
- [React官方文档](https://react.dev/)
- [Ant Design组件库](https://ant.design/)
- [TanStack Query](https://tanstack.com/query/latest)
- [Zustand状态管理](https://github.com/pmndrs/zustand)

## 🐛 常见问题

### Q: 地图不显示？
**A**: 检查网络是否正常，确保能访问 `https://c.basemaps.cartocdn.com`

### Q: API请求失败？
**A**:
1. 确认后端服务已启动（`http://127.0.0.1:8000`）
2. 检查CORS配置是否包含 `http://localhost:5173`

### Q: 热更新不工作？
**A**:
1. 重启开发服务器 `npm run dev`
2. 清除浏览器缓存
3. 检查文件保存是否成功

### Q: TypeScript报错？
**A**:
1. 重启VS Code的TypeScript服务
2. 运行 `npm install` 确保依赖完整
3. 检查 `tsconfig.json` 配置

## 📝 待办事项

- [ ] 添加轨迹播放功能（时间轴回放）
- [ ] 性能优化（虚拟滚动、图层缓存）
- [ ] 添加单元测试
- [ ] 编写E2E测试
- [ ] 支持导出轨迹数据
- [ ] 添加轨迹统计分析面板

## 👥 贡献

本项目用于终端区航迹预训练模型研究，单用户本地使用。

## 📄 许可

内部研究项目
