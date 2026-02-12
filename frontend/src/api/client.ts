/**
 * Axios HTTP客户端配置
 */
import axios, { AxiosError } from 'axios';
import type { ApiError } from '../types/api';

// 从环境变量获取API基础URL
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * 创建Axios实例
 */
export const apiClient = axios.create({
  baseURL,
  timeout: 30000, // 30秒超时
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * 请求拦截器
 */
apiClient.interceptors.request.use(
  (config) => {
    // 可以在这里添加认证token等
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * 响应拦截器
 */
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<ApiError>) => {
    // 统一错误处理
    if (error.response) {
      // 服务器返回错误
      console.error('API Error:', {
        status: error.response.status,
        message: error.response.data?.detail || error.message,
        url: error.config?.url,
      });
    } else if (error.request) {
      // 请求发送但没有收到响应
      console.error('Network Error:', error.message);
    } else {
      // 请求配置错误
      console.error('Request Error:', error.message);
    }
    return Promise.reject(error);
  }
);

/**
 * 处理API错误并返回用户友好的错误消息
 */
export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiError>;
    if (axiosError.response?.data?.detail) {
      return axiosError.response.data.detail;
    }
    if (axiosError.response?.status) {
      switch (axiosError.response.status) {
        case 400:
          return '请求参数错误';
        case 404:
          return '资源未找到';
        case 500:
          return '服务器内部错误';
        case 503:
          return '服务暂时不可用';
        default:
          return `请求失败: ${axiosError.response.status}`;
      }
    }
    if (axiosError.code === 'ECONNABORTED') {
      return '请求超时，请检查网络连接';
    }
    if (axiosError.code === 'ERR_NETWORK') {
      return '网络错误，请检查后端服务是否启动';
    }
  }
  return '未知错误';
};
