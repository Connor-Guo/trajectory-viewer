/**
 * 轨迹相关API函数
 */
import { apiClient } from './client';
import type {
  TrajectoryPoint,
  TrajectoryQueryParams,
  H3Aggregation,
  H3AggregationParams,
} from '../types/trajectory';

/**
 * 查询轨迹点
 * @param params 查询参数
 * @returns 轨迹点列表
 */
export const fetchTrajectories = async (
  params: TrajectoryQueryParams
): Promise<TrajectoryPoint[]> => {
  const response = await apiClient.get<TrajectoryPoint[]>('/api/trajectories', {
    params,
  });
  return response.data;
};

/**
 * 查询单个航班的完整轨迹
 * @param flightNo 航班号
 * @param startTime 开始时间(可选)
 * @param endTime 结束时间(可选)
 * @returns 轨迹点列表
 */
export const fetchFlightTrajectory = async (
  flightNo: string,
  startTime?: string,
  endTime?: string
): Promise<TrajectoryPoint[]> => {
  const response = await apiClient.get<TrajectoryPoint[]>(
    `/api/trajectories/${flightNo}`,
    {
      params: { start_time: startTime, end_time: endTime },
    }
  );
  return response.data;
};

/**
 * 查询H3网格聚合数据(用于热力图)
 * @param params 查询参数
 * @returns H3聚合数据列表
 */
export const fetchH3Aggregation = async (
  params: H3AggregationParams
): Promise<H3Aggregation[]> => {
  const response = await apiClient.get<H3Aggregation[]>(
    '/api/trajectories/aggregate/h3',
    { params }
  );
  return response.data;
};

/**
 * 获取数据库中的日期范围
 * @returns {min_date: string | null, max_date: string | null}
 */
export const fetchDateRange = async (): Promise<{
  min_date: string | null;
  max_date: string | null;
}> => {
  const response = await apiClient.get('/api/trajectories/metadata/date-range');
  return response.data;
};
