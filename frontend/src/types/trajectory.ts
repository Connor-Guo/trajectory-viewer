/**
 * 轨迹点数据类型
 */
export interface TrajectoryPoint {
  id: number;
  flight_no: string;
  timestamp: string;
  longitude: number;
  latitude: number;
  altitude: number | null;
  speed: number | null;
  vertical_speed: number | null;
  heading: number | null;
  aircraft_type: string | null;
  ad_type: string | null; // 'A' for Arrival, 'D' for Departure
  runway: string | null;
  route: string | null;
  direction: string | null;
  h3_index_11: string | null;
}

/**
 * H3聚合数据类型
 */
export interface H3Aggregation {
  h3_index: string;
  count: number;
  avg_altitude: number | null;
  flight_count: number;
}

/**
 * 轨迹查询参数
 */
export interface TrajectoryQueryParams {
  min_lon: number;
  max_lon: number;
  min_lat: number;
  max_lat: number;
  start_date?: string;
  end_date?: string;
  flight_no?: string;
  aircraft_type?: string;
  ad_type?: 'A' | 'D';
  min_altitude?: number;
  max_altitude?: number;
  zoom_level?: number;
  limit?: number;
  offset?: number;
}

/**
 * H3聚合查询参数
 */
export interface H3AggregationParams {
  min_lon: number;
  max_lon: number;
  min_lat: number;
  max_lat: number;
  start_date?: string;
  end_date?: string;
  resolution?: number;
}
