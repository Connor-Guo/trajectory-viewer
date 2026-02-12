/**
 * 地图状态管理 (Zustand)
 */
import { create } from 'zustand';
import type { ViewState, BoundingBox } from '../types/map';
import { calculateBbox, expandBbox } from '../utils/bbox';

interface MapState {
  // 视口状态
  viewState: ViewState;

  // 边界框
  bbox: BoundingBox;

  // 视口尺寸
  viewportWidth: number;
  viewportHeight: number;

  // 手动刷新触发器
  manualRefreshTrigger: number;

  // 操作
  setViewState: (viewState: ViewState) => void;
  updateBbox: () => void;
  setViewportSize: (width: number, height: number) => void;
  flyTo: (longitude: number, latitude: number, zoom?: number) => void;
  triggerManualRefresh: () => void;
}

// 从环境变量获取初始地图配置
const initialLon = Number(import.meta.env.VITE_MAP_INITIAL_LON) || 118.5;
const initialLat = Number(import.meta.env.VITE_MAP_INITIAL_LAT) || 31.9;
const initialZoom = Number(import.meta.env.VITE_MAP_INITIAL_ZOOM) || 10;

const initialViewState: ViewState = {
  longitude: initialLon,
  latitude: initialLat,
  zoom: initialZoom,
  pitch: 0,
  bearing: 0,
};

export const useMapStore = create<MapState>((set, get) => ({
  viewState: initialViewState,

  bbox: calculateBbox(initialViewState),

  viewportWidth: window.innerWidth,
  viewportHeight: window.innerHeight,

  manualRefreshTrigger: 0,

  setViewState: (viewState: ViewState) => {
    set({ viewState });
    // 更新bbox（但不触发数据加载）
    get().updateBbox();
  },

  updateBbox: () => {
    const { viewState, viewportWidth, viewportHeight } = get();
    const rawBbox = calculateBbox(viewState, viewportWidth, viewportHeight);
    // 扩展边界框50%，避免拖动时频繁重新加载
    const bbox = expandBbox(rawBbox, 0.5);
    set({ bbox });
  },

  setViewportSize: (width: number, height: number) => {
    set({
      viewportWidth: width,
      viewportHeight: height,
    });
    // 更新bbox（但不触发数据加载）
    get().updateBbox();
  },

  flyTo: (longitude: number, latitude: number, zoom?: number) => {
    set({
      viewState: {
        ...get().viewState,
        longitude,
        latitude,
        zoom: zoom || get().viewState.zoom,
        transitionDuration: 1000, // 1秒过渡动画
      },
    });
  },

  triggerManualRefresh: () => {
    set((state) => ({
      manualRefreshTrigger: state.manualRefreshTrigger + 1,
    }));
  },
}));
