import { apiClient, mockDelay, IS_MOCK } from './client'
import type {
  FederationMember,
  FederationStatus,
  GovernanceVote,
  BlockRecord,
  VoteStatus,
  CastVoteRequest,
} from '@/types/node'

// ============================================================================
// Mock Data Storage
// ============================================================================

const mockMembers: Map<string, FederationMember> = new Map()
const mockVotes: Map<string, GovernanceVote> = new Map()
const mockBlocks: Map<string, BlockRecord[]> = new Map()

// Initialize mock data
function initMockData() {
  if (mockMembers.size > 0) return

  const now = new Date()
  const oneDay = 24 * 60 * 60 * 1000

  // Federation members (PoA validators)
  const sampleMembers: FederationMember[] = [
    {
      did: 'did:natp:main:east-1',
      name: '主节点-华东',
      address: '0x1234567890abcdef1234567890abcdef12345678',
      publicKey: { kty: 'EC', crv: 'secp256k1', x: 'east1x', y: 'east1y' },
      endpoint: 'https://east-1.rwa.network',
      location: '上海',
      operator: 'RWA Foundation',
      status: 'ONLINE',
      syncStatus: 'SYNCED',
      currentBlock: 12345678,
      totalBlocks: 234567,
      lastBlockTime: new Date(now.getTime() - 5 * 60 * 1000).toISOString(),
      uptime: 45 * 24 * 60 * 60,
      availability: 99.95,
      votingPower: 25,
      joinedAt: new Date(now.getTime() - 365 * oneDay).toISOString(),
    },
    {
      did: 'did:natp:main:north-1',
      name: '主节点-华北',
      address: '0xabcdef1234567890abcdef1234567890abcdef12',
      publicKey: { kty: 'EC', crv: 'secp256k1', x: 'north1x', y: 'north1y' },
      endpoint: 'https://north-1.rwa.network',
      location: '北京',
      operator: 'RWA Foundation',
      status: 'ONLINE',
      syncStatus: 'SYNCED',
      currentBlock: 12345677,
      totalBlocks: 215432,
      lastBlockTime: new Date(now.getTime() - 8 * 60 * 1000).toISOString(),
      uptime: 30 * 24 * 60 * 60,
      availability: 99.88,
      votingPower: 25,
      joinedAt: new Date(now.getTime() - 300 * oneDay).toISOString(),
    },
    {
      did: 'did:natp:main:south-1',
      name: '主节点-华南',
      address: '0x567890abcdef1234567890abcdef123456789012',
      publicKey: { kty: 'EC', crv: 'secp256k1', x: 'south1x', y: 'south1y' },
      endpoint: 'https://south-1.rwa.network',
      location: '深圳',
      operator: 'RWA Foundation',
      status: 'ONLINE',
      syncStatus: 'SYNCED',
      currentBlock: 12345678,
      totalBlocks: 198765,
      lastBlockTime: new Date(now.getTime() - 3 * 60 * 1000).toISOString(),
      uptime: 60 * 24 * 60 * 60,
      availability: 99.92,
      votingPower: 25,
      joinedAt: new Date(now.getTime() - 400 * oneDay).toISOString(),
    },
    {
      did: 'did:natp:main:west-1',
      name: '主节点-西南',
      address: '0x890abcdef1234567890abcdef12345678901234',
      publicKey: { kty: 'EC', crv: 'secp256k1', x: 'west1x', y: 'west1y' },
      endpoint: 'https://west-1.rwa.network',
      location: '成都',
      operator: 'RWA Foundation',
      status: 'ONLINE',
      syncStatus: 'SYNCING',
      currentBlock: 12345670,
      totalBlocks: 187654,
      lastBlockTime: new Date(now.getTime() - 15 * 60 * 1000).toISOString(),
      uptime: 25 * 24 * 60 * 60,
      availability: 99.75,
      votingPower: 25,
      joinedAt: new Date(now.getTime() - 200 * oneDay).toISOString(),
    },
  ]

  sampleMembers.forEach(member => {
    mockMembers.set(member.did, member)
    mockBlocks.set(member.did, generateBlockHistory(member))
  })

  // Governance votes
  const sampleVotes: GovernanceVote[] = [
    {
      id: 'vote-001',
      type: 'NODE_ONBOARD',
      title: '节点入网申请 - 南京金融科技有限公司',
      description: '申请机构「南京金融科技有限公司」请求以 ISSUER 角色加入联盟网络。该机构已完成 KYB 验证，提交材料齐全。',
      proposer: 'did:natp:main:east-1',
      proposerName: '主节点-华东',
      votes: [
        { voter: 'did:natp:main:east-1', voterName: '主节点-华东', approve: true, comment: '审核材料齐全，符合入网条件', votedAt: new Date(now.getTime() - 3 * oneDay).toISOString() },
      ],
      requiredApprovals: 3,
      currentApprovals: 1,
      status: 'VOTING',
      createdAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
      expiresAt: new Date(now.getTime() + 2 * oneDay).toISOString(),
      relatedApplicationId: 'app-001',
    },
    {
      id: 'vote-002',
      type: 'POLICY_CHANGE',
      title: '策略变更 - 调整 KYC 验证级别要求',
      description: '提议将机构投资者的 KYC 验证级别从 STANDARD 提升至 ACCREDITED，以符合最新监管要求。',
      proposer: 'did:natp:main:north-1',
      proposerName: '主节点-华北',
      votes: [
        { voter: 'did:natp:main:north-1', voterName: '主节点-华北', approve: true, votedAt: new Date(now.getTime() - 10 * oneDay).toISOString() },
        { voter: 'did:natp:main:east-1', voterName: '主节点-华东', approve: true, votedAt: new Date(now.getTime() - 9 * oneDay).toISOString() },
        { voter: 'did:natp:main:south-1', voterName: '主节点-华南', approve: true, votedAt: new Date(now.getTime() - 8 * oneDay).toISOString() },
      ],
      requiredApprovals: 3,
      currentApprovals: 3,
      status: 'APPROVED',
      createdAt: new Date(now.getTime() - 12 * oneDay).toISOString(),
      expiresAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
    },
    {
      id: 'vote-003',
      type: 'NODE_OFFBOARD',
      title: '节点退网 - 成都中正审计事务所',
      description: '由于该节点长期离线（超过30天），提议强制退网。',
      proposer: 'did:natp:main:east-1',
      proposerName: '主节点-华东',
      votes: [
        { voter: 'did:natp:main:east-1', voterName: '主节点-华东', approve: true, votedAt: new Date(now.getTime() - 35 * oneDay).toISOString() },
        { voter: 'did:natp:main:north-1', voterName: '主节点-华北', approve: true, votedAt: new Date(now.getTime() - 34 * oneDay).toISOString() },
        { voter: 'did:natp:main:south-1', voterName: '主节点-华南', approve: false, comment: '建议再给一周时间', votedAt: new Date(now.getTime() - 33 * oneDay).toISOString() },
        { voter: 'did:natp:main:west-1', voterName: '主节点-西南', approve: true, votedAt: new Date(now.getTime() - 32 * oneDay).toISOString() },
      ],
      requiredApprovals: 3,
      currentApprovals: 3,
      status: 'APPROVED',
      createdAt: new Date(now.getTime() - 40 * oneDay).toISOString(),
      expiresAt: new Date(now.getTime() - 33 * oneDay).toISOString(),
    },
    {
      id: 'vote-004',
      type: 'MEMBER_CHANGE',
      title: '成员变更 - 调整华南节点投票权重',
      description: '由于华南节点出块稳定性提升，建议将其投票权重从 20% 调整至 25%。',
      proposer: 'did:natp:main:south-1',
      proposerName: '主节点-华南',
      votes: [
        { voter: 'did:natp:main:south-1', voterName: '主节点-华南', approve: true, votedAt: new Date(now.getTime() - 20 * oneDay).toISOString() },
      ],
      requiredApprovals: 3,
      currentApprovals: 1,
      status: 'EXPIRED',
      createdAt: new Date(now.getTime() - 25 * oneDay).toISOString(),
      expiresAt: new Date(now.getTime() - 18 * oneDay).toISOString(),
    },
  ]

  sampleVotes.forEach(vote => {
    mockVotes.set(vote.id, vote)
  })
}

function generateBlockHistory(member: FederationMember): BlockRecord[] {
  const blocks: BlockRecord[] = []
  const now = Date.now()
  const baseBlock = member.currentBlock

  for (let i = 0; i < 20; i++) {
    blocks.push({
      blockNumber: baseBlock - i * 8,
      timestamp: new Date(now - i * 5 * 60 * 1000).toISOString(),
      transactions: Math.floor(Math.random() * 20) + 5,
      gasUsed: Math.floor(Math.random() * 3000000) + 1000000,
    })
  }

  return blocks
}

// ============================================================================
// Federation API
// ============================================================================

export const federationApi = {
  /**
   * 获取联盟状态
   */
  async getStatus(): Promise<FederationStatus> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockData()

      const members = Array.from(mockMembers.values())
      const onlineMembers = members.filter(m => m.status === 'ONLINE').length
      const totalMembers = members.length
      const onlineRatio = onlineMembers / totalMembers

      let consensusStatus: FederationStatus['consensusStatus']
      if (onlineRatio >= 0.67) {
        consensusStatus = 'NORMAL'
      } else if (onlineRatio >= 0.5) {
        consensusStatus = 'DEGRADED'
      } else {
        consensusStatus = 'CRITICAL'
      }

      const pendingVotes = Array.from(mockVotes.values()).filter(v => v.status === 'VOTING').length

      return {
        totalMembers,
        onlineMembers,
        consensusStatus,
        latestBlock: Math.max(...members.map(m => m.currentBlock)),
        latestBlockTime: new Date().toISOString(),
        pendingVotes,
      }
    }

    const res = await apiClient.get('/federation')
    return res.data.data
  },

  /**
   * 获取联盟成员列表
   */
  async listMembers(): Promise<FederationMember[]> {
    if (IS_MOCK) {
      await mockDelay(400)
      initMockData()

      return Array.from(mockMembers.values()).sort((a, b) =>
        b.votingPower - a.votingPower
      )
    }

    const res = await apiClient.get('/federation/members')
    return res.data.data
  },

  /**
   * 获取联盟成员详情
   */
  async getMember(did: string): Promise<FederationMember> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockData()

      const member = mockMembers.get(did)
      if (!member) {
        throw { code: 'MEMBER_NOT_FOUND', message: '联盟成员不存在' }
      }
      return member
    }

    const res = await apiClient.get(`/federation/members/${encodeURIComponent(did)}`)
    return res.data.data
  },

  /**
   * 获取成员出块历史
   */
  async getMemberBlocks(did: string): Promise<BlockRecord[]> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockData()

      return mockBlocks.get(did) || []
    }

    const res = await apiClient.get(`/federation/members/${encodeURIComponent(did)}/blocks`)
    return res.data.data
  },

  /**
   * 获取成员投票历史
   */
  async getMemberVoteHistory(did: string): Promise<GovernanceVote[]> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockData()

      return Array.from(mockVotes.values())
        .filter(v => v.votes.some(vote => vote.voter === did))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    }

    const res = await apiClient.get(`/federation/members/${encodeURIComponent(did)}/votes`)
    return res.data.data
  },

  /**
   * 获取投票列表
   */
  async listVotes(status?: VoteStatus): Promise<GovernanceVote[]> {
    if (IS_MOCK) {
      await mockDelay(400)
      initMockData()

      let votes = Array.from(mockVotes.values())
      if (status) {
        votes = votes.filter(v => v.status === status)
      }
      return votes.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    }

    const res = await apiClient.get('/federation/votes', { params: { status } })
    return res.data.data
  },

  /**
   * 获取投票详情
   */
  async getVote(id: string): Promise<GovernanceVote> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockData()

      const vote = mockVotes.get(id)
      if (!vote) {
        throw { code: 'VOTE_NOT_FOUND', message: '投票不存在' }
      }
      return vote
    }

    const res = await apiClient.get(`/federation/votes/${id}`)
    return res.data.data
  },

  /**
   * 投票
   */
  async castVote(id: string, data: CastVoteRequest): Promise<{ thresholdReached: boolean }> {
    if (IS_MOCK) {
      await mockDelay(1000)
      initMockData()

      const vote = mockVotes.get(id)
      if (!vote) {
        throw { code: 'VOTE_NOT_FOUND', message: '投票不存在' }
      }
      if (vote.status !== 'VOTING') {
        throw { code: 'VOTE_CLOSED', message: '投票已结束' }
      }

      // Check if already voted
      const existingVote = vote.votes.find(v => v.voter === 'did:natp:main:current')
      if (existingVote) {
        throw { code: 'ALREADY_VOTED', message: '您已投票' }
      }

      // Add vote
      vote.votes.push({
        voter: 'did:natp:main:current',
        voterName: '当前用户',
        approve: data.approve,
        comment: data.comment,
        votedAt: new Date().toISOString(),
      })

      // Update approval count
      vote.currentApprovals = vote.votes.filter(v => v.approve).length

      // Check threshold
      if (vote.currentApprovals >= vote.requiredApprovals) {
        vote.status = 'APPROVED'
        return { thresholdReached: true }
      }

      // Check if all members voted but didn't reach threshold
      const totalMembers = mockMembers.size
      if (vote.votes.length >= totalMembers && vote.currentApprovals < vote.requiredApprovals) {
        vote.status = 'REJECTED'
      }

      return { thresholdReached: false }
    }

    const res = await apiClient.post(`/federation/votes/${id}/cast`, data)
    return res.data.data
  },
}
