/**
 * 航班相关API函数
 */
import { apiClient } from './client';
import type { Flight, FlightQueryParams } from '../types/flight';

/**
 * 查询航班列表
 * @param params 查询参数
 * @returns 航班列表
 */
export const fetchFlights = async (
  params: FlightQueryParams
): Promise<Flight[]> => {
  const response = await apiClient.get<Flight[]>('/api/flights', { params });
  return response.data;
};

/**
 * 查询单个航班详情
 * @param flightNo 航班号
 * @param date 日期
 * @returns 航班详情
 */
export const fetchFlightDetail = async (
  flightNo: string,
  date: string
): Promise<Flight> => {
  const response = await apiClient.get<Flight>(`/api/flights/${flightNo}`, {
    params: { date },
  });
  return response.data;
};
