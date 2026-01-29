import { apiClient, mockDelay, IS_MOCK } from './client'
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
// Mock 存储
// ============================================================================

let mockKYCStatus: KYCStatusResponse = {
  status: 'NONE',
}

let mockExpertStatus: ExpertStatusResponse = {
  status: 'NONE',
}

// ============================================================================
// Capabilities API
// ============================================================================

export const capabilitiesApi = {
  /**
   * 获取可升级的能力列表
   */
  async getAvailable(): Promise<{
    available: DIDCapability[]
    locked: DIDCapability[]
    requirements: Record<DIDCapability, string>
  }> {
    if (IS_MOCK) {
      await mockDelay(200)
      return {
        available: ['TICKET_REQUEST', 'ASSET_VIEW'],
        locked: ['ASSET_INVEST', 'ASSET_INVEST_ACCREDITED', 'AUDIT_ATTEST'],
        requirements: {
          TICKET_REQUEST: '创建 DID 即可获得',
          ASSET_VIEW: '创建 DID 即可获得',
          ASSET_INVEST: '完成 KYC Standard 认证',
          ASSET_INVEST_ACCREDITED: '完成 KYC Accredited 认证',
          AUDIT_ATTEST: '完成专家资质认证',
          ASSET_ISSUE: '完成机构 KYB 认证',
          ASSET_HOST: '注册为机构节点',
          TICKET_ISSUE: '仅限 Trust Anchor',
          TICKET_VERIFY: '注册为节点',
        },
      }
    }
    
    const res = await apiClient.get<ApiResponse<{
      available: DIDCapability[]
      locked: DIDCapability[]
      requirements: Record<DIDCapability, string>
    }>>('/capabilities')
    return res.data.data
  },

  /**
   * 发起 KYC 认证
   * 
   * Mock 模式下会自动模拟完成认证流程
   */
  async startKYC(data: StartKYCRequest): Promise<StartKYCResponse & { mockCompleted?: boolean }> {
    if (IS_MOCK) {
      await mockDelay(500)
      
      // 模拟：设置为 pending 状态
      mockKYCStatus = {
        status: 'PENDING',
        level: data.level,
      }
      
      // Mock 模式下自动完成认证（模拟第三方回调）
      await mockDelay(1000)
      mockKYCStatus = {
        status: 'VERIFIED',
        level: data.level,
        verifiedAt: new Date().toISOString(),
      }
      
      return {
        sessionId: 'kyc-session-' + Date.now(),
        redirectUrl: 'https://kyc-provider.example.com/verify?session=' + Date.now(),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        mockCompleted: true, // 标记 mock 已自动完成
      }
    }
    
    const res = await apiClient.post<ApiResponse<StartKYCResponse>>('/kyc/start', data)
    return res.data.data
  },

  /**
   * 获取 KYC 状态
   */
  async getKYCStatus(): Promise<KYCStatusResponse> {
    if (IS_MOCK) {
      await mockDelay(200)
      return { ...mockKYCStatus }
    }
    
    const res = await apiClient.get<ApiResponse<KYCStatusResponse>>('/kyc/status')
    return res.data.data
  },

  /**
   * 模拟完成 KYC（仅用于开发测试）
   */
  async mockCompleteKYC(level: 'BASIC' | 'STANDARD' | 'ACCREDITED'): Promise<KYCStatusResponse> {
    if (IS_MOCK) {
      await mockDelay(1500)
      
      mockKYCStatus = {
        status: 'VERIFIED',
        level,
        verifiedAt: new Date().toISOString(),
      }
      
      return { ...mockKYCStatus }
    }
    
    throw new Error('This API is only available in mock mode')
  },

  /**
   * 申请专家资质
   * 
   * Mock 模式下会自动模拟批准流程
   */
  async applyExpert(data: ApplyExpertRequest): Promise<{ applicationId: string; mockApproved?: boolean }> {
    if (IS_MOCK) {
      await mockDelay(800)
      
      mockExpertStatus = {
        status: 'PENDING',
        expertType: data.expertType,
      }
      
      // Mock 模式下自动批准（模拟审核流程）
      await mockDelay(1000)
      mockExpertStatus = {
        status: 'APPROVED',
        expertType: data.expertType,
        approvedAt: new Date().toISOString(),
      }
      
      return {
        applicationId: 'expert-app-' + Date.now(),
        mockApproved: true, // 标记 mock 已自动批准
      }
    }
    
    const res = await apiClient.post<ApiResponse<{ applicationId: string }>>('/expert/apply', data)
    return res.data.data
  },

  /**
   * 获取专家资质状态
   */
  async getExpertStatus(): Promise<ExpertStatusResponse> {
    if (IS_MOCK) {
      await mockDelay(200)
      return { ...mockExpertStatus }
    }
    
    const res = await apiClient.get<ApiResponse<ExpertStatusResponse>>('/expert/status')
    return res.data.data
  },

  /**
   * 模拟批准专家资质（仅用于开发测试）
   */
  async mockApproveExpert(expertType: string): Promise<ExpertStatusResponse> {
    if (IS_MOCK) {
      await mockDelay(1500)
      
      mockExpertStatus = {
        status: 'APPROVED',
        expertType,
        approvedAt: new Date().toISOString(),
      }
      
      return { ...mockExpertStatus }
    }
    
    throw new Error('This API is only available in mock mode')
  },

  /**
   * 重置 mock 状态（仅用于开发测试）
   */
  resetMockStatus(): void {
    mockKYCStatus = { status: 'NONE' }
    mockExpertStatus = { status: 'NONE' }
  },
}
