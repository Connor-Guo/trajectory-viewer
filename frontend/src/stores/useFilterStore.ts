/**
 * 过滤器状态管理 (Zustand)
 */
import { create } from 'zustand';
import type { Dayjs } from 'dayjs';

interface FilterState {
  // 过滤条件
  dateRange: [Dayjs | null, Dayjs | null];
  flightNo: string | null;
  aircraftTypes: string[];
  adType: 'A' | 'D' | null; // 'A' for Arrival, 'D' for Departure
  altitudeRange: [number, number]; // [min, max]
  terminal: string | null;

  // 操作
  setDateRange: (range: [Dayjs | null, Dayjs | null]) => void;
  setFlightNo: (flightNo: string | null) => void;
  setAircraftTypes: (types: string[]) => void;
  setAdType: (type: 'A' | 'D' | null) => void;
  setAltitudeRange: (range: [number, number]) => void;
  setTerminal: (terminal: string | null) => void;
  reset: () => void;
}

// 默认过滤条件
const defaultFilters = {
  dateRange: [null, null] as [Dayjs | null, Dayjs | null],
  flightNo: null,
  aircraftTypes: [],
  adType: null as 'A' | 'D' | null,
  altitudeRange: [0, 15000] as [number, number],
  terminal: null,
};

export const useFilterStore = create<FilterState>((set) => ({
  ...defaultFilters,

  setDateRange: (range) => set({ dateRange: range }),

  setFlightNo: (flightNo) => set({ flightNo: flightNo || null }),

  setAircraftTypes: (types) => set({ aircraftTypes: types }),

  setAdType: (type) => set({ adType: type }),

  setAltitudeRange: (range) => set({ altitudeRange: range }),

  setTerminal: (terminal) => set({ terminal: terminal || null }),

  reset: () => set(defaultFilters),
}));
