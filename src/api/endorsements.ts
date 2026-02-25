import { apiClient } from './client'
import type {
  EndorsementRequestListItem,
  EndorsementRequest,
  EndorsementRequestListParams,
  CreateEndorsementRequestPayload,
  SubmitEndorsementPayload,
  RequestAdditionalInfoPayload,
  EndorsementVCListItem,
} from '@/types/endorsement'
import type { PaginatedResponse } from '@/types'

export const endorsementsApi = {
  /**
   * 获取背书申请列表
   */
  async list(params?: EndorsementRequestListParams): Promise<PaginatedResponse<EndorsementRequestListItem>> {
    const res = await apiClient.get<{ data: PaginatedResponse<EndorsementRequestListItem> }>('/endorsements', {
      params: {
        page: params?.page,
        pageSize: params?.pageSize,
        status: params?.status?.join(','),
        category: params?.category?.join(','),
        role: params?.role,
        assetId: params?.assetId,
        search: params?.search,
      },
    })
    return res.data.data
  },

  /**
   * 获取背书申请详情
   */
  async getDetail(id: string): Promise<EndorsementRequest> {
    const res = await apiClient.get<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}`)
    return res.data.data
  },

  /**
   * 创建背书申请
   */
  async create(payload: CreateEndorsementRequestPayload): Promise<EndorsementRequest> {
    const res = await apiClient.post<{ data: EndorsementRequest }>('/endorsements', payload)
    return res.data.data
  },

  /**
   * 专家接受背书申请
   */
  async accept(id: string): Promise<EndorsementRequest> {
    const res = await apiClient.post<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}/accept`)
    return res.data.data
  },

  /**
   * 专家拒绝背书申请
   */
  async reject(id: string, reason?: string): Promise<EndorsementRequest> {
    const res = await apiClient.post<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}/reject`, { reason })
    return res.data.data
  },

  /**
   * 专家开始审核
   */
  async startReview(id: string): Promise<EndorsementRequest> {
    const res = await apiClient.post<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}/start-review`)
    return res.data.data
  },

  /**
   * 专家请求补充材料
   */
  async requestAdditionalInfo(payload: RequestAdditionalInfoPayload): Promise<EndorsementRequest> {
    const res = await apiClient.post<{ data: EndorsementRequest }>(
      `/endorsements/${encodeURIComponent(payload.requestId)}/request-info`,
      payload
    )
    return res.data.data
  },

  /**
   * 专家提交审核结果并签发背书
   */
  async submit(payload: SubmitEndorsementPayload): Promise<EndorsementRequest> {
    const res = await apiClient.post<{ data: EndorsementRequest }>(
      `/endorsements/${encodeURIComponent(payload.requestId)}/submit`,
      payload
    )
    return res.data.data
  },

  /**
   * 获取资产关联的背书 VCs
   */
  async getAssetEndorsements(assetId: string): Promise<EndorsementVCListItem[]> {
    const res = await apiClient.get<{ data: EndorsementVCListItem[] }>(
      `/assets/${encodeURIComponent(assetId)}/endorsements`
    )
    return res.data.data
  },

  /**
   * 取消背书申请
   */
  async cancel(id: string): Promise<EndorsementRequest> {
    const res = await apiClient.post<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}/cancel`)
    return res.data.data
  },
}
