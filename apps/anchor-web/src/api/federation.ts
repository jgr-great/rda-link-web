import { apiClient } from './client'
import type {
  FederationMember,
  FederationStatus,
  GovernanceVote,
  BlockRecord,
  VoteStatus,
  CastVoteRequest,
} from '@/types/node'

// ============================================================================
// Federation API - 开发环境由 MSW 拦截并提供 mock 数据
// ============================================================================

export const federationApi = {
  async getStatus(): Promise<FederationStatus> {
    const res = await apiClient.get('/federation')
    return res.data.data
  },

  async listMembers(): Promise<FederationMember[]> {
    const res = await apiClient.get('/federation/members')
    return res.data.data
  },

  async getMember(did: string): Promise<FederationMember> {
    const res = await apiClient.get(`/federation/members/${encodeURIComponent(did)}`)
    return res.data.data
  },

  async getMemberBlocks(did: string): Promise<BlockRecord[]> {
    const res = await apiClient.get(`/federation/members/${encodeURIComponent(did)}/blocks`)
    return res.data.data
  },

  async getMemberVoteHistory(did: string): Promise<GovernanceVote[]> {
    const res = await apiClient.get(`/federation/members/${encodeURIComponent(did)}/votes`)
    return res.data.data
  },

  async listVotes(status?: VoteStatus): Promise<GovernanceVote[]> {
    const res = await apiClient.get('/federation/votes', { params: { status } })
    return res.data.data
  },

  async getVote(id: string): Promise<GovernanceVote> {
    const res = await apiClient.get(`/federation/votes/${id}`)
    return res.data.data
  },

  async castVote(id: string, data: CastVoteRequest): Promise<{ thresholdReached: boolean }> {
    const res = await apiClient.post(`/federation/votes/${id}/cast`, data)
    return res.data.data
  },
}
