import axios, { AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios'
import type { ApiError } from '@/types'

// API 基础配置
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'

// 创建 Axios 实例
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器 - 添加 token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // 从 localStorage 获取 token
    const authData = localStorage.getItem('rda-link-auth')
    if (authData) {
      try {
        const parsed = JSON.parse(authData)
        const token = parsed?.state?.accessToken
        if (token) {
          config.headers.Authorization = `Bearer ${token}`
        }
      } catch {
        // ignore parse error
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器 - 处理错误
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiError>) => {
    if (error.response) {
      const { status, data } = error.response

      // 401 未授权 - 清除 token 并跳转登录
      if (status === 401) {
        localStorage.removeItem('rda-link-auth')
        window.location.href = '/login'
      }

      // 返回 API 错误
      return Promise.reject({
        code: data?.code || 'UNKNOWN_ERROR',
        message: data?.message || '请求失败',
        details: data?.details,
      })
    }

    // 网络错误
    return Promise.reject({
      code: 'NETWORK_ERROR',
      message: '网络连接失败，请检查网络',
    })
  }
)

// Mock 延迟工具函数
export function mockDelay(ms: number = 500): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

// Mock 模式标志
export const IS_MOCK = true
