/**
 * 颜色映射工具函数
 * 用于将数据值映射到可视化颜色
 */

/**
 * 根据高度返回颜色(蓝→绿→黄→红)
 * @param altitude 高度(英尺)
 * @returns RGB颜色数组 [r, g, b]
 */
export const altitudeToColor = (altitude: number | null): [number, number, number] => {
  if (altitude === null) {
    return [128, 128, 128]; // 灰色表示缺失数据
  }

  if (altitude < 500) return [0, 102, 204];       // 深蓝色 (低空)
  if (altitude < 1500) return [0, 153, 51];       // 绿色 (中低空)
  if (altitude < 2500) return [255, 204, 0];      // 黄色 (中空)
  if (altitude < 4000) return [255, 128, 0];      // 橙色 (中高空)
  return [255, 51, 51];                           // 红色 (高空)
};

/**
 * 根据计数值返回热力图颜色
 * @param count 轨迹点数量
 * @returns RGB颜色数组 [r, g, b]
 */
export const countToHeatmapColor = (count: number): [number, number, number] => {
  if (count === 0) return [200, 200, 200];        // 灰色 (无数据)
  if (count < 10) return [255, 255, 178];         // 浅黄色
  if (count < 50) return [254, 204, 92];          // 橙黄色
  if (count < 100) return [253, 141, 60];         // 橙色
  if (count < 500) return [240, 59, 32];          // 红橙色
  return [189, 0, 38];                            // 深红色 (高密度)
};

/**
 * 根据速度返回颜色
 * @param speed 速度(节)
 * @returns RGB颜色数组 [r, g, b]
 */
export const speedToColor = (speed: number | null): [number, number, number] => {
  if (speed === null) {
    return [128, 128, 128]; // 灰色表示缺失数据
  }

  if (speed < 100) return [0, 102, 204];          // 蓝色 (慢速)
  if (speed < 200) return [0, 153, 153];          // 青色
  if (speed < 300) return [0, 204, 102];          // 绿色
  if (speed < 400) return [255, 204, 0];          // 黄色
  if (speed < 500) return [255, 128, 0];          // 橙色
  return [255, 51, 51];                           // 红色 (高速)
};

/**
 * 根据航班号生成一致的颜色(用于区分不同航班)
 * @param flightNo 航班号
 * @returns RGB颜色数组 [r, g, b]
 */
export const flightNoToColor = (flightNo: string): [number, number, number] => {
  // 使用简单的哈希函数生成颜色
  let hash = 0;
  for (let i = 0; i < flightNo.length; i++) {
    hash = flightNo.charCodeAt(i) + ((hash << 5) - hash);
  }

  const r = (hash & 0xFF0000) >> 16;
  const g = (hash & 0x00FF00) >> 8;
  const b = hash & 0x0000FF;

  return [r, g, b];
};

/**
 * 高亮颜色(用于选中状态)
 */
export const HIGHLIGHT_COLOR: [number, number, number] = [255, 0, 255]; // 品红色

/**
 * 默认颜色(用于无特定属性时)
 */
export const DEFAULT_COLOR: [number, number, number] = [100, 149, 237]; // 矢车菊蓝
