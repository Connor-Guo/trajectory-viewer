/**
 * API响应包装类型
 */
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status: string;
}

/**
 * API错误响应
 */
export interface ApiError {
  detail: string;
  status_code: number;
}

/**
 * 分页响应
 */
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  offset: number;
  limit: number;
}
