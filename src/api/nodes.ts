import { apiClient } from './client'
import type {
  OrganizationNode,
  NodeApplication,
  NodeEvent,
  NodeStats,
  NodeListRequest,
  ApplicationStatus,
  SuspendNodeRequest,
  ResumeNodeRequest,
  DeactivateNodeRequest,
  ApproveApplicationRequest,
  RejectApplicationRequest,
  SubmitApplicationRequest,
} from '@/types/node'
import type { PaginatedResponse } from '@/types'

// ============================================================================
// Nodes API - 开发环境由 MSW 拦截并提供 mock 数据
// ============================================================================

export const nodesApi = {
  /**
   * 获取节点统计
   */
  async getStats(): Promise<NodeStats> {
    const res = await apiClient.get('/nodes/stats')
    return res.data.data
  },

  /**
   * 获取节点列表
   */
  async list(params?: NodeListRequest): Promise<PaginatedResponse<OrganizationNode>> {
    const res = await apiClient.get('/nodes', { params })
    return res.data.data
  },

  /**
   * 获取节点详情
   */
  async getDetail(did: string): Promise<OrganizationNode> {
    const res = await apiClient.get(`/nodes/${encodeURIComponent(did)}`)
    return res.data.data
  },

  /**
   * 获取节点事件日志
   */
  async getEvents(did: string): Promise<NodeEvent[]> {
    const res = await apiClient.get(`/nodes/${encodeURIComponent(did)}/events`)
    return res.data.data
  },

  /**
   * 暂停节点
   */
  async suspend(did: string, data: SuspendNodeRequest): Promise<void> {
    await apiClient.post(`/nodes/${encodeURIComponent(did)}/suspend`, data)
  },

  /**
   * 恢复节点
   */
  async resume(did: string, data: ResumeNodeRequest): Promise<void> {
    await apiClient.post(`/nodes/${encodeURIComponent(did)}/resume`, data)
  },

  /**
   * 强制退网
   */
  async deactivate(did: string, data: DeactivateNodeRequest): Promise<void> {
    await apiClient.post(`/nodes/${encodeURIComponent(did)}/deactivate`, data)
  },

  /**
   * 检查节点别名是否可用
   */
  async checkAliasAvailable(alias: string): Promise<{ available: boolean; suggestion?: string }> {
    const res = await apiClient.get('/nodes/check-alias', { params: { alias } })
    return res.data.data
  },

  /**
   * 提交入网申请
   */
  async submitApplication(data: SubmitApplicationRequest): Promise<{ applicationId: string; status: ApplicationStatus }> {
    const res = await apiClient.post('/nodes/applications', data)
    return res.data.data
  },

  /**
   * 获取入网申请列表
   */
  async listApplications(status?: ApplicationStatus): Promise<NodeApplication[]> {
    const res = await apiClient.get('/nodes/applications', { params: { status } })
    return res.data.data
  },

  /**
   * 获取入网申请详情
   */
  async getApplication(id: string): Promise<NodeApplication> {
    const res = await apiClient.get(`/nodes/applications/${id}`)
    return res.data.data
  },

  /**
   * 通过入网申请
   */
  async approveApplication(id: string, data: ApproveApplicationRequest): Promise<{ thresholdReached: boolean }> {
    const res = await apiClient.post(`/nodes/applications/${id}/approve`, data)
    return res.data.data
  },

  /**
   * 拒绝入网申请
   */
  async rejectApplication(id: string, data: RejectApplicationRequest): Promise<void> {
    await apiClient.post(`/nodes/applications/${id}/reject`, data)
  },
}
