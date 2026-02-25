import { apiClient } from './client'
import type {
  StartKYCRequest,
  StartKYCResponse,
  KYCStatusResponse,
  ApplyExpertRequest,
  ExpertStatusResponse,
  ApiResponse,
} from './types'
import type { DIDCapability } from '@/types'

// ============================================================================
// Capabilities API - 开发环境由 MSW 拦截并提供 mock 数据
// ============================================================================

export const capabilitiesApi = {
  async getAvailable(): Promise<{
    available: DIDCapability[]
    locked: DIDCapability[]
    requirements: Record<DIDCapability, string>
  }> {
    const res = await apiClient.get<ApiResponse<{
      available: DIDCapability[]
      locked: DIDCapability[]
      requirements: Record<DIDCapability, string>
    }>>('/capabilities')
    return res.data.data
  },

  async startKYC(data: StartKYCRequest): Promise<StartKYCResponse & { mockCompleted?: boolean }> {
    const res = await apiClient.post<ApiResponse<StartKYCResponse & { mockCompleted?: boolean }>>('/kyc/start', data)
    return res.data.data
  },

  async getKYCStatus(): Promise<KYCStatusResponse> {
    const res = await apiClient.get<ApiResponse<KYCStatusResponse>>('/kyc/status')
    return res.data.data
  },

  /**
   * 模拟完成 KYC（仅用于开发测试，MSW 提供 /mock/kyc/complete）
   */
  async mockCompleteKYC(level: 'BASIC' | 'STANDARD' | 'ACCREDITED'): Promise<KYCStatusResponse> {
    const res = await apiClient.post<ApiResponse<KYCStatusResponse>>('/mock/kyc/complete', { level })
    return res.data.data
  },

  async applyExpert(data: ApplyExpertRequest): Promise<{ applicationId: string; mockApproved?: boolean }> {
    const res = await apiClient.post<ApiResponse<{ applicationId: string; mockApproved?: boolean }>>('/expert/apply', data)
    return res.data.data
  },

  async getExpertStatus(): Promise<ExpertStatusResponse> {
    const res = await apiClient.get<ApiResponse<ExpertStatusResponse>>('/expert/status')
    return res.data.data
  },

  /**
   * 模拟批准专家资质（仅用于开发测试，MSW 提供 /mock/expert/approve）
   */
  async mockApproveExpert(expertType: string): Promise<ExpertStatusResponse> {
    const res = await apiClient.post<ApiResponse<ExpertStatusResponse>>('/mock/expert/approve', { expertType })
    return res.data.data
  },

  /**
   * 重置 mock 状态（仅用于开发测试）
   */
  resetMockStatus(): void {
    void apiClient.post('/mock/capabilities/reset')
  },
}
