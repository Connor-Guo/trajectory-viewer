/**
 * 航班数据类型
 */
export interface Flight {
  flight_no: string;
  date: string;
  aircraft_type: string | null;
  origin: string | null;
  destination: string | null;
  ad_type: string | null; // 'A' for Arrival, 'D' for Departure
  runway: string | null;
  route: string | null;
  direction: string | null;
  first_timestamp: string | null;
  last_timestamp: string | null;
  point_count: number | null;
  terminal_area: string | null;
}

/**
 * 航班查询参数
 */
export interface FlightQueryParams {
  date?: string;
  ad_type?: 'A' | 'D';
  terminal_area?: string;
  limit?: number;
  offset?: number;
}
