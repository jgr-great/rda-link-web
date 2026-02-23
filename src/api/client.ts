import axios, { AxiosError, type AxiosInstance, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import type { ApiError } from '@/types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const AUTH_STORAGE_KEY = 'rda-link-auth'

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

let isRefreshing = false
let failedQueue: Array<{
  resolve: (token: string) => void
  reject: (error: unknown) => void
}> = []

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach(({ resolve, reject }) => {
    if (token) {
      resolve(token)
    } else {
      reject(error)
    }
  })
  failedQueue = []
}

function getAuthState() {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)?.state ?? null
  } catch {
    return null
  }
}

function clearAuthAndRedirect() {
  localStorage.removeItem(AUTH_STORAGE_KEY)
  window.location.href = '/login'
}

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const state = getAuthState()
    if (state?.accessToken) {
      config.headers.Authorization = `Bearer ${state.accessToken}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean }

    if (!error.response) {
      return Promise.reject({
        error: 'NETWORK_ERROR',
        code: 'NETWORK_ERROR',
        message: '网络连接失败，请检查网络',
      })
    }

    const { status, data } = error.response
    const isRefreshRequest = originalRequest.url?.includes('/auth/token/refresh')

    if (status === 401 && !isRefreshRequest && !originalRequest._retry) {
      const state = getAuthState()
      const refreshToken = state?.refreshToken

      if (!refreshToken) {
        clearAuthAndRedirect()
        return Promise.reject({ error: 'UNAUTHORIZED', code: 'UNAUTHORIZED', message: '未授权' })
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        }).then((token) => {
          originalRequest.headers = { ...originalRequest.headers, Authorization: `Bearer ${token}` }
          return apiClient(originalRequest)
        })
      }

      isRefreshing = true
      originalRequest._retry = true

      try {
        const { data: refreshResponse } = await axios.post(
          `${API_BASE_URL}/auth/token/refresh`,
          { refresh_token: refreshToken },
          { headers: { 'Content-Type': 'application/json' } },
        )

        const refreshData = refreshResponse.data
        const newAccessToken = refreshData.access_token
        const newRefreshToken = refreshData.refresh_token

        const raw = localStorage.getItem(AUTH_STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw)
          parsed.state = {
            ...parsed.state,
            accessToken: newAccessToken,
            refreshToken: newRefreshToken,
          }
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(parsed))
        }

        processQueue(null, newAccessToken)
        originalRequest.headers = { ...originalRequest.headers, Authorization: `Bearer ${newAccessToken}` }
        return apiClient(originalRequest)
      } catch (refreshError) {
        processQueue(refreshError, null)
        clearAuthAndRedirect()
        return Promise.reject({ error: 'TOKEN_REFRESH_FAILED', code: 'TOKEN_REFRESH_FAILED', message: '登录已过期' })
      } finally {
        isRefreshing = false
      }
    }

    return Promise.reject({
      status,
      error: data?.code || 'UNKNOWN_ERROR',
      code: data?.code || 'UNKNOWN_ERROR',
      message: data?.message || '请求失败',
    })
  },
)

export function mockDelay(ms: number = 500): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const IS_MOCK = false
