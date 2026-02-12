/**
 * 轨迹点和路径图层
 * 使用ScatterplotLayer渲染采样后的轨迹点，PathLayer连接点形成路径
 */
import { ScatterplotLayer, PathLayer } from '@deck.gl/layers';
import type { Layer } from '@deck.gl/core';
import type { TrajectoryPoint } from '../../../types/trajectory';
import { altitudeToColor, HIGHLIGHT_COLOR } from '../../../utils/colors';

interface CreateTrajectoryLayerProps {
  data: TrajectoryPoint[];
  selectedFlightNo?: string | null;
  onHover?: (info: any) => void;
  onClick?: (info: any) => void;
  maxFlights?: number; // 最大显示的航班数量，默认50
}

// 返回类型，包含图层和是否超出限制的标志
export interface TrajectoryLayerResult {
  layers: Layer[];
  isLimited: boolean; // 是否达到了限制
  totalFlights: number; // 总航班数
  displayedFlights: number; // 实际显示的航班数
}

/**
 * 按航班号分组轨迹点
 */
const groupByFlight = (
  points: TrajectoryPoint[]
): Map<string, TrajectoryPoint[]> => {
  const groups = new Map<string, TrajectoryPoint[]>();

  points.forEach((point) => {
    const flightNo = point.flight_no;
    if (!groups.has(flightNo)) {
      groups.set(flightNo, []);
    }
    groups.get(flightNo)!.push(point);
  });

  // 对每个航班的点按时间戳排序
  groups.forEach((flightPoints) => {
    flightPoints.sort(
      (a, b) =>
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
  });

  return groups;
};

/**
 * 对轨迹点进行采样（按点数间隔或时间间隔，取显示更多点的条件）
 * @param points 轨迹点数组（已按时间排序）
 * @param pointInterval 点数间隔（默认10个点）
 * @param timeInterval 时间间隔（默认10秒）
 * @returns 采样后的轨迹点数组
 */
const samplePoints = (
  points: TrajectoryPoint[],
  pointInterval: number = 10,
  timeInterval: number = 10
): TrajectoryPoint[] => {
  if (points.length <= 2) {
    return points; // 如果点数太少，返回所有点
  }

  const sampled: TrajectoryPoint[] = [];
  sampled.push(points[0]); // 始终包含第一个点

  let lastSampledPoint = points[0];
  let lastSampledIndex = 0;

  for (let i = 1; i < points.length - 1; i++) {
    const currentPoint = points[i];

    // 计算距上一个采样点的点数间隔
    const pointsDiff = i - lastSampledIndex;

    // 计算距上一个采样点的时间间隔（秒）
    const timeDiff =
      (new Date(currentPoint.timestamp).getTime() -
        new Date(lastSampledPoint.timestamp).getTime()) /
      1000;

    // 判断是否应该采样：点数间隔或时间间隔，取显示更多点的条件
    // 即：满足任一条件就采样
    if (pointsDiff >= pointInterval || timeDiff >= timeInterval) {
      sampled.push(currentPoint);
      lastSampledPoint = currentPoint;
      lastSampledIndex = i;
    }
  }

  // 始终包含最后一个点，保证轨迹完整性
  const lastPoint = points[points.length - 1];
  if (sampled[sampled.length - 1] !== lastPoint) {
    sampled.push(lastPoint);
  }

  return sampled;
};

/**
 * 创建轨迹图层（包括点和路径）
 */
export const createTrajectoryPointsLayer = ({
  data,
  selectedFlightNo,
  onHover,
  onClick,
  maxFlights = 50, // 默认最多显示50条航班
}: CreateTrajectoryLayerProps): TrajectoryLayerResult => {
  if (!data || data.length === 0) {
    return {
      layers: [],
      isLimited: false,
      totalFlights: 0,
      displayedFlights: 0,
    };
  }

  // 按航班分组
  const flightGroups = groupByFlight(data);
  const totalFlights = flightGroups.size;

  // 限制显示的航班数量：优先显示选中的航班
  let flightsToDisplay = new Map<string, TrajectoryPoint[]>();
  let isLimited = false;

  if (selectedFlightNo && flightGroups.has(selectedFlightNo)) {
    // 如果有选中的航班，先加入
    flightsToDisplay.set(selectedFlightNo, flightGroups.get(selectedFlightNo)!);
  }

  // 添加其他航班直到达到maxFlights
  for (const [flightNo, points] of flightGroups.entries()) {
    if (flightsToDisplay.size >= maxFlights) {
      isLimited = true;
      break;
    }
    if (!flightsToDisplay.has(flightNo)) {
      flightsToDisplay.set(flightNo, points);
    }
  }

  const displayedFlights = flightsToDisplay.size;

  // 对每个航班的点进行采样
  // TODO: 后续在控制面板中提供参数配置
  const POINT_INTERVAL = 20; // 点数间隔
  const TIME_INTERVAL = 20; // 时间间隔（秒）

  const sampledPointsMap = new Map<string, TrajectoryPoint[]>();
  flightsToDisplay.forEach((points, flightNo) => {
    sampledPointsMap.set(
      flightNo,
      samplePoints(points, POINT_INTERVAL, TIME_INTERVAL)
    );
  });

  // 将所有采样后的点平铺为一维数组（用于ScatterplotLayer）
  const allSampledPoints: TrajectoryPoint[] = [];
  sampledPointsMap.forEach((points) => {
    allSampledPoints.push(...points);
  });

  // 构建路径数据（用于PathLayer）
  // 每两个相邻点之间创建一个路径段，使其颜色可以随高度变化
  interface PathData {
    flightNo: string;
    path: [number, number, number][];
    color: [number, number, number, number];
  }

  const pathData: PathData[] = [];
  sampledPointsMap.forEach((points, flightNo) => {
    if (points.length < 2) return; // 至少需要2个点才能形成路径

    const isSelected = flightNo === selectedFlightNo;

    // 将轨迹分段：每两个相邻点之间创建一个路径段
    for (let i = 0; i < points.length - 1; i++) {
      const p1 = points[i];
      const p2 = points[i + 1];

      const segment: [number, number, number][] = [
        [p1.longitude, p1.latitude, p1.altitude || 0],
        [p2.longitude, p2.latitude, p2.altitude || 0],
      ];

      // 使用线段中点的高度确定颜色
      const midAltitude = ((p1.altitude || 0) + (p2.altitude || 0)) / 2;
      const color: [number, number, number, number] = isSelected
        ? [...HIGHLIGHT_COLOR, 255]
        : [...altitudeToColor(midAltitude), 180];

      pathData.push({ flightNo, path: segment, color });
    }
  });

  // 创建路径图层
  const pathLayer = new PathLayer<PathData>({
    id: 'trajectory-paths',
    data: pathData,
    pickable: true,
    widthScale: 1,
    widthMinPixels: 2,
    widthMaxPixels: 8,
    getPath: (d) => d.path,
    getColor: (d) => d.color,
    getWidth: (d) => (d.flightNo === selectedFlightNo ? 6 : 3),
    updateTriggers: {
      getColor: [selectedFlightNo],
      getWidth: [selectedFlightNo],
    },
    onHover,
    onClick,
  });

  // 创建轨迹点图层
  const scatterLayer = new ScatterplotLayer<TrajectoryPoint>({
    id: 'trajectory-points',
    data: allSampledPoints,
    pickable: true,
    opacity: 0.9,
    stroked: true,
    filled: true,
    radiusScale: 1,
    radiusMinPixels: 3,
    radiusMaxPixels: 12,
    lineWidthMinPixels: 1,

    // 位置：[经度, 纬度, 高度]
    getPosition: (d) => [d.longitude, d.latitude, d.altitude || 0],

    // 半径
    getRadius: (d) => {
      // 选中的航班显示更大的点
      return d.flight_no === selectedFlightNo ? 120 : 60;
    },

    // 填充颜色：根据高度或选中状态
    getFillColor: (d) => {
      if (d.flight_no === selectedFlightNo) {
        return HIGHLIGHT_COLOR; // 品红色高亮
      }
      return altitudeToColor(d.altitude);
    },

    // 边框颜色
    getLineColor: (d) => {
      if (d.flight_no === selectedFlightNo) {
        return [255, 255, 255]; // 白色边框
      }
      return [0, 0, 0, 120]; // 半透明黑色边框
    },

    // 更新触发器：只在选中航班变化时更新颜色
    updateTriggers: {
      getFillColor: [selectedFlightNo],
      getRadius: [selectedFlightNo],
      getLineColor: [selectedFlightNo],
    },

    // 交互事件
    onHover,
    onClick,
  });

  // 返回结果：图层数组和限制信息
  return {
    layers: [pathLayer, scatterLayer], // 先绘制路径，再绘制点（点在上层）
    isLimited,
    totalFlights,
    displayedFlights,
  };
};
