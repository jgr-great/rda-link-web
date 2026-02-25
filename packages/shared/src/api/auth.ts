import { apiClient } from './client'
import type {
  RegisterRequest,
  PasswordLoginRequest,
  SIWELoginRequest,
  LoginResponse,
  SIWEMessageResponse,
  TokenPairResponse,
  DataResponse,
} from './types'
import type { SessionItem } from '../types'

export const authApi = {
  async register(data: RegisterRequest): Promise<LoginResponse> {
    const res = await apiClient.post<DataResponse<LoginResponse>>('/auth/register', data)
    return res.data.data
  },

  async loginPassword(data: PasswordLoginRequest): Promise<LoginResponse> {
    const res = await apiClient.post<DataResponse<LoginResponse>>('/auth/password/login', data)
    return res.data.data
  },

  async getSIWEMessage(address: string, chainId?: number): Promise<SIWEMessageResponse> {
    const res = await apiClient.get<DataResponse<SIWEMessageResponse>>('/auth/siwe/message', {
      params: { address, chain_id: chainId ?? 1 },
    })
    return res.data.data
  },

  async loginSIWE(data: SIWELoginRequest): Promise<LoginResponse> {
    const res = await apiClient.post<DataResponse<LoginResponse>>('/auth/siwe/login', data)
    return res.data.data
  },

  async refreshToken(refresh_token: string): Promise<TokenPairResponse> {
    const res = await apiClient.post<DataResponse<TokenPairResponse>>('/auth/token/refresh', { refresh_token })
    return res.data.data
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout')
  },

  async logoutAll(): Promise<void> {
    await apiClient.post('/auth/logout/all')
  },

  async listSessions(): Promise<SessionItem[]> {
    const res = await apiClient.get<DataResponse<SessionItem[]>>('/auth/sessions')
    return res.data.data
  },

  async revokeSession(id: string): Promise<void> {
    await apiClient.delete(`/auth/sessions/${id}`)
  },
}
