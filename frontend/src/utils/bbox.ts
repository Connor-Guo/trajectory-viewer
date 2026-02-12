/**
 * 边界框计算工具函数
 */
import { WebMercatorViewport } from '@deck.gl/core';
import type { ViewState, BoundingBox } from '../types/map';

/**
 * 根据视口状态计算边界框
 * @param viewState 当前视口状态
 * @param width 视口宽度
 * @param height 视口高度
 * @returns 边界框 {minLon, maxLon, minLat, maxLat}
 */
export const calculateBbox = (
  viewState: ViewState,
  width: number = window.innerWidth,
  height: number = window.innerHeight
): BoundingBox => {
  try {
    const viewport = new WebMercatorViewport({
      ...viewState,
      width,
      height,
    });

    // unproject返回[longitude, latitude]
    const [minLon, minLat] = viewport.unproject([0, height]);
    const [maxLon, maxLat] = viewport.unproject([width, 0]);

    return {
      minLon: Math.max(minLon, -180),
      maxLon: Math.min(maxLon, 180),
      minLat: Math.max(minLat, -90),
      maxLat: Math.min(maxLat, 90),
    };
  } catch (error) {
    console.error('Error calculating bbox:', error);
    // 返回默认值
    return {
      minLon: viewState.longitude - 1,
      maxLon: viewState.longitude + 1,
      minLat: viewState.latitude - 1,
      maxLat: viewState.latitude + 1,
    };
  }
};

/**
 * 检查边界框是否有效
 * @param bbox 边界框
 * @returns 是否有效
 */
export const isValidBbox = (bbox: BoundingBox): boolean => {
  return (
    bbox.minLon < bbox.maxLon &&
    bbox.minLat < bbox.maxLat &&
    bbox.minLon >= -180 &&
    bbox.maxLon <= 180 &&
    bbox.minLat >= -90 &&
    bbox.maxLat <= 90
  );
};

/**
 * 扩展边界框(增加缓冲区)
 * @param bbox 原始边界框
 * @param factor 扩展因子(0-1之间)
 * @returns 扩展后的边界框
 */
export const expandBbox = (bbox: BoundingBox, factor: number = 0.1): BoundingBox => {
  const lonBuffer = (bbox.maxLon - bbox.minLon) * factor;
  const latBuffer = (bbox.maxLat - bbox.minLat) * factor;

  return {
    minLon: Math.max(bbox.minLon - lonBuffer, -180),
    maxLon: Math.min(bbox.maxLon + lonBuffer, 180),
    minLat: Math.max(bbox.minLat - latBuffer, -90),
    maxLat: Math.min(bbox.maxLat + latBuffer, 90),
  };
};
