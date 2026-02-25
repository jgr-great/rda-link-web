import { apiClient } from './client'
import type {
  AssetListItem,
  AssetDetail,
  AssetListRequest,
  IssuerAssetManifest,
  AssetRegistration,
  AssetRegistrationListItem,
  AssetRegistrationListRequest,
  AssetRegistrationFile,
  CreateAssetRegistrationPayload,
  UpdateAssetRegistrationPayload,
} from '@/types/asset'
import type { PaginatedResponse } from '@/types'

export const assetsApi = {
  /**
   * 获取资产列表
   */
  async list(params?: AssetListRequest): Promise<PaginatedResponse<AssetListItem>> {
    const res = await apiClient.get<{ data: PaginatedResponse<AssetListItem> }>('/assets', {
      params: {
        page: params?.page,
        pageSize: params?.pageSize,
        status: params?.status?.join(','),
        type: params?.type?.join(','),
        issuer: params?.issuer,
        projectId: params?.projectId,
        search: params?.search,
        sortBy: params?.sortBy,
        sortOrder: params?.sortOrder,
      },
    })
    return res.data.data
  },

  /**
   * 获取资产详情
   */
  async getDetail(id: string): Promise<AssetDetail> {
    const res = await apiClient.get<{ data: AssetDetail }>(`/assets/${encodeURIComponent(id)}`)
    return res.data.data
  },

  /**
   * 获取发行方资产清单 (Manifest)
   */
  async getManifestByIssuer(issuerDid: string): Promise<IssuerAssetManifest | null> {
    try {
      const res = await apiClient.get<{ data: IssuerAssetManifest | null }>(
        `/nodes/${encodeURIComponent(issuerDid)}/manifest`
      )
      return res.data.data ?? null
    } catch (e: unknown) {
      if (e && typeof e === 'object' && 'response' in e) {
        const err = e as { response?: { status?: number } }
        if (err.response?.status === 404) return null
      }
      throw e
    }
  },

  // ==========================================================================
  // 资产登记申请
  // ==========================================================================

  /**
   * 获取资产登记申请列表
   */
  async listRegistrations(params?: AssetRegistrationListRequest): Promise<PaginatedResponse<AssetRegistrationListItem>> {
    const res = await apiClient.get<{ data: PaginatedResponse<AssetRegistrationListItem> }>('/assets/registrations', {
      params: {
        page: params?.page,
        pageSize: params?.pageSize,
        status: params?.status?.join(','),
        type: params?.type?.join(','),
        projectId: params?.projectId,
        search: params?.search,
      },
    })
    return res.data.data
  },

  /**
   * 获取资产登记申请详情
   */
  async getRegistration(id: string): Promise<AssetRegistration> {
    const res = await apiClient.get<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}`)
    return res.data.data
  },

  /**
   * 创建资产登记申请
   */
  async createRegistration(payload: CreateAssetRegistrationPayload): Promise<AssetRegistration> {
    const res = await apiClient.post<{ data: AssetRegistration }>('/assets/registrations', payload)
    return res.data.data
  },

  /**
   * 更新资产登记申请
   */
  async updateRegistration(id: string, payload: UpdateAssetRegistrationPayload): Promise<AssetRegistration> {
    const res = await apiClient.patch<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}`, payload)
    return res.data.data
  },

  /**
   * 上传文件到资产登记申请
   */
  async uploadFile(registrationId: string, file: File, category?: string): Promise<AssetRegistrationFile> {
    const formData = new FormData()
    formData.append('file', file)
    if (category) formData.append('category', category)

    const res = await apiClient.post<{ data: AssetRegistrationFile }>(
      `/assets/registrations/${encodeURIComponent(registrationId)}/files`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    )
    return res.data.data
  },

  /**
   * 删除资产登记申请的文件
   */
  async deleteFile(registrationId: string, fileId: string): Promise<void> {
    await apiClient.delete(`/assets/registrations/${encodeURIComponent(registrationId)}/files/${encodeURIComponent(fileId)}`)
  },

  /**
   * 提交资产登记申请（进入待分配专家状态）
   */
  async submitRegistration(id: string): Promise<AssetRegistration> {
    const res = await apiClient.post<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}/submit`)
    return res.data.data
  },

  /**
   * 锁定文件并构建 Manifest
   */
  async lockFilesAndBuildManifest(id: string): Promise<AssetRegistration> {
    const res = await apiClient.post<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}/lock-and-anchor`)
    return res.data.data
  },

  /**
   * 取消资产登记申请
   */
  async cancelRegistration(id: string): Promise<AssetRegistration> {
    const res = await apiClient.post<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}/cancel`)
    return res.data.data
  },
}
