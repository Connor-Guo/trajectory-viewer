/**
 * 轨迹数据查询Hook
 * 使用React Query自动管理数据获取、缓存和更新
 */
import { useQuery } from '@tanstack/react-query';
import { useMapStore } from '../stores/useMapStore';
import { useFilterStore } from '../stores/useFilterStore';
import { fetchTrajectories } from '../api/trajectories';
import { useDebounce } from './useDebounce';
import type { TrajectoryPoint } from '../types/trajectory';

/**
 * 查询轨迹数据Hook
 * 手动触发数据获取，不再自动响应地图和过滤条件变化
 */
export const useTrajectories = () => {
  const { viewState, bbox, manualRefreshTrigger } = useMapStore();
  const filters = useFilterStore();

  return useQuery<TrajectoryPoint[], Error>({
    queryKey: [
      'trajectories',
      manualRefreshTrigger, // 只根据手动刷新触发器来重新查询
    ],
    queryFn: async () => {
      // 构建查询参数（使用当前的 bbox 和 filters 值）
      const params: Record<string, any> = {
        min_lon: bbox.minLon,
        max_lon: bbox.maxLon,
        min_lat: bbox.minLat,
        max_lat: bbox.maxLat,
        zoom_level: Math.floor(viewState.zoom),
        limit: 200000, // 大幅增加limit，确保获取viewport内的完整轨迹
      };

      // 只添加非空的可选参数（时间使用ISO格式，精确到秒）
      if (filters.dateRange[0]) {
        params.start_date = filters.dateRange[0].toISOString();
      }
      if (filters.dateRange[1]) {
        params.end_date = filters.dateRange[1].toISOString();
      }
      if (filters.flightNo) {
        params.flight_no = filters.flightNo;
      }
      if (filters.aircraftTypes.length > 0) {
        params.aircraft_type = filters.aircraftTypes[0];
      }
      if (filters.adType) {
        params.ad_type = filters.adType;
      }

      // 高度范围总是包含（有默认值）
      params.min_altitude = filters.altitudeRange[0];
      params.max_altitude = filters.altitudeRange[1];

      return fetchTrajectories(params);
    },
    enabled: manualRefreshTrigger > 0, // 只有触发器大于0时才启用查询（首次需要手动触发）
    staleTime: 5 * 60 * 1000, // 5分钟缓存
    retry: 1,
  });
};
