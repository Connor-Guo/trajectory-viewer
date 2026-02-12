/**
 * 选择状态管理 (Zustand)
 */
import { create } from 'zustand';
import type { TrajectoryPoint } from '../types/trajectory';

interface SelectionState {
  // 选中的航班号
  selectedFlightNo: string | null;

  // 悬停的轨迹点
  hoveredPoint: TrajectoryPoint | null;

  // 操作
  setSelectedFlight: (flightNo: string | null) => void;
  setHoveredPoint: (point: TrajectoryPoint | null) => void;
  clearSelection: () => void;
}

export const useSelectionStore = create<SelectionState>((set) => ({
  selectedFlightNo: null,
  hoveredPoint: null,

  setSelectedFlight: (flightNo) => set({ selectedFlightNo: flightNo }),

  setHoveredPoint: (point) => set({ hoveredPoint: point }),

  clearSelection: () =>
    set({
      selectedFlightNo: null,
      hoveredPoint: null,
    }),
}));
