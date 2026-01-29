import { apiClient, mockDelay, IS_MOCK } from './client'
import type { 
  LoginRequest, 
  LoginResponse, 
  RegisterRequest,
  SendCodeRequest,
  ApiResponse,
} from './types'
import type { User } from '@/types'

// ============================================================================
// Mock 数据
// ============================================================================

const mockUser: User = {
  id: 'user-1',
  email: 'demo@example.com',
  emailVerified: true,
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2025-01-15T00:00:00Z',
  identityLevel: 0,
  wallets: [],
}

// ============================================================================
// Auth API
// ============================================================================

export const authApi = {
  /**
   * 邮箱密码登录
   */
  async login(data: LoginRequest): Promise<LoginResponse> {
    if (IS_MOCK) {
      await mockDelay(500)
      return {
        user: { ...mockUser, email: data.email },
        accessToken: 'mock-access-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
        expiresIn: 3600,
      }
    }
    const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', data)
    return res.data.data
  },

  /**
   * 验证码登录
   */
  async loginWithCode(email: string, code: string): Promise<LoginResponse> {
    if (IS_MOCK) {
      await mockDelay(500)
      return {
        user: { ...mockUser, email },
        accessToken: 'mock-access-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
        expiresIn: 3600,
      }
    }
    const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login/code', { email, code })
    return res.data.data
  },

  /**
   * 注册
   */
  async register(data: RegisterRequest): Promise<LoginResponse> {
    if (IS_MOCK) {
      await mockDelay(800)
      return {
        user: {
          ...mockUser,
          id: 'user-' + Date.now(),
          email: data.email,
          emailVerified: false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        accessToken: 'mock-access-token-' + Date.now(),
        refreshToken: 'mock-refresh-token-' + Date.now(),
        expiresIn: 3600,
      }
    }
    const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/register', data)
    return res.data.data
  },

  /**
   * 发送验证码
   */
  async sendCode(data: SendCodeRequest): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(300)
      console.log('[Mock] 验证码已发送到:', data.email)
      return
    }
    await apiClient.post('/auth/send-code', data)
  },

  /**
   * 刷新 Token
   */
  async refreshToken(refreshToken: string): Promise<{ accessToken: string; expiresIn: number }> {
    if (IS_MOCK) {
      await mockDelay(200)
      return {
        accessToken: 'mock-access-token-' + Date.now(),
        expiresIn: 3600,
      }
    }
    const res = await apiClient.post<ApiResponse<{ accessToken: string; expiresIn: number }>>(
      '/auth/refresh',
      { refreshToken }
    )
    return res.data.data
  },

  /**
   * 登出
   */
  async logout(): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(100)
      return
    }
    await apiClient.post('/auth/logout')
  },

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(): Promise<User> {
    if (IS_MOCK) {
      await mockDelay(200)
      return mockUser
    }
    const res = await apiClient.get<ApiResponse<User>>('/auth/me')
    return res.data.data
  },
}
