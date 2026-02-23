import { apiClient, mockDelay, IS_MOCK } from './client'
import type {
  EndorsementRequestListItem,
  EndorsementRequest,
  EndorsementRequestListParams,
  CreateEndorsementRequestPayload,
  SubmitEndorsementPayload,
  RequestAdditionalInfoPayload,
  EndorsementVCListItem,
  EndorsementRequestStatus,
  EndorsementCategory,
} from '@/types/endorsement'
import type { PaginatedResponse } from '@/types'

// ============================================================================
// Mock Data
// ============================================================================

const mockEndorsementRequests: Map<string, EndorsementRequest> = new Map()

function initMockEndorsementRequests() {
  if (mockEndorsementRequests.size > 0) return

  const now = new Date()
  const oneDay = 24 * 60 * 60 * 1000

  const sampleRequests: EndorsementRequest[] = [
    {
      id: 'er-001',
      assetId: 'asset-rwa-bond-001',
      assetName: 'RWA 债券 2024-001',
      category: 'LEGAL_REVIEW',
      level: 'FULL',
      status: 'ISSUED',
      applicantDid: 'did:natp:node:law-alliance-shanghai',
      applicantName: '上海律盟律师事务所',
      expertDid: 'did:natp:expert:law-firm-abc',
      expertName: 'ABC 律师事务所',
      createdAt: new Date(now.getTime() - 25 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 20 * oneDay).toISOString(),
      expectedBy: new Date(now.getTime() - 15 * oneDay).toISOString(),
      target: {
        type: 'ASSET',
        uri: 'natp://law-alliance-shanghai/contracts/2024/rwa-bond-001.pdf',
        metadata: {
          name: 'RWA 债券 2024-001',
          value: '10000000',
          currency: 'CNY',
        },
      },
      expert: {
        did: 'did:natp:expert:law-firm-abc',
        name: 'ABC 律师事务所',
        type: 'LEGAL',
        reputation: 95,
        qualifications: [
          {
            type: 'LICENSE',
            name: '律师执业证',
            issuer: '司法部',
            number: '12345678',
            validUntil: '2028-12-31',
            verified: true,
          },
        ],
      },
      scope: ['合同主体资格审查', '条款合法性审核', '签署流程合规性'],
      accessGrant: {
        resources: [
          'natp://law-alliance-shanghai/contracts/2024/rwa-bond-001.pdf',
          'natp://law-alliance-shanghai/docs/business-license.pdf',
        ],
        validFrom: new Date(now.getTime() - 25 * oneDay).toISOString(),
        validUntil: new Date(now.getTime() - 10 * oneDay).toISOString(),
        renderMode: 'CANVAS',
        watermark: true,
      },
      timeline: [
        { timestamp: new Date(now.getTime() - 25 * oneDay).toISOString(), event: '提交申请', actor: '上海律盟律师事务所' },
        { timestamp: new Date(now.getTime() - 24 * oneDay).toISOString(), event: '专家接受', actor: 'ABC 律师事务所' },
        { timestamp: new Date(now.getTime() - 23 * oneDay).toISOString(), event: '开始审核', actor: 'ABC 律师事务所' },
        { timestamp: new Date(now.getTime() - 21 * oneDay).toISOString(), event: '审核完成', actor: 'ABC 律师事务所' },
        { timestamp: new Date(now.getTime() - 20 * oneDay).toISOString(), event: '背书签发', actor: 'ABC 律师事务所' },
      ],
      result: {
        conclusion: 'APPROVED',
        summary: '经审核，本合同符合中国法律规定，条款完整有效。',
        findings: [],
        recommendations: [],
        limitations: ['本意见仅基于所提供文件，不涉及商业可行性评估'],
      },
      manifestRoot: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    },
    {
      id: 'er-002',
      assetId: 'asset-rwa-bond-001',
      assetName: 'RWA 债券 2024-001',
      category: 'VALUATION',
      level: 'STANDARD',
      status: 'ISSUED',
      applicantDid: 'did:natp:node:law-alliance-shanghai',
      applicantName: '上海律盟律师事务所',
      expertDid: 'did:natp:expert:valuator-xyz',
      expertName: 'XYZ 资产评估',
      createdAt: new Date(now.getTime() - 22 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 18 * oneDay).toISOString(),
      target: {
        type: 'ASSET',
        uri: 'natp://law-alliance-shanghai/contracts/2024/rwa-bond-001.pdf',
      },
      expert: {
        did: 'did:natp:expert:valuator-xyz',
        name: 'XYZ 资产评估',
        type: 'VALUATION',
        reputation: 88,
      },
      timeline: [
        { timestamp: new Date(now.getTime() - 22 * oneDay).toISOString(), event: '提交申请' },
        { timestamp: new Date(now.getTime() - 21 * oneDay).toISOString(), event: '专家接受' },
        { timestamp: new Date(now.getTime() - 19 * oneDay).toISOString(), event: '审核完成' },
        { timestamp: new Date(now.getTime() - 18 * oneDay).toISOString(), event: '背书签发' },
      ],
      result: {
        conclusion: 'APPROVED',
        summary: '基于市场比较法评估，价值区间 950-1050 万元。',
      },
      manifestRoot: '0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890',
    },
    {
      id: 'er-003',
      assetId: 'asset-bond-pending',
      assetName: 'RWA 债券 2024-002（待上架）',
      category: 'LEGAL_REVIEW',
      level: 'FULL',
      status: 'IN_REVIEW',
      applicantDid: 'did:natp:node:law-alliance-shanghai',
      applicantName: '上海律盟律师事务所',
      expertDid: 'did:natp:expert:law-firm-abc',
      expertName: 'ABC 律师事务所',
      createdAt: new Date(now.getTime() - 3 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * oneDay).toISOString(),
      expectedBy: new Date(now.getTime() + 7 * oneDay).toISOString(),
      target: {
        type: 'ASSET',
        uri: 'natp://law-alliance-shanghai/contracts/2024/rwa-bond-002.pdf',
      },
      expert: {
        did: 'did:natp:expert:law-firm-abc',
        name: 'ABC 律师事务所',
        type: 'LEGAL',
        reputation: 95,
      },
      scope: ['合同主体资格审查', '条款合法性审核'],
      timeline: [
        { timestamp: new Date(now.getTime() - 3 * oneDay).toISOString(), event: '提交申请' },
        { timestamp: new Date(now.getTime() - 2 * oneDay).toISOString(), event: '专家接受' },
        { timestamp: new Date(now.getTime() - 1 * oneDay).toISOString(), event: '开始审核' },
      ],
    },
    {
      id: 'er-004',
      assetId: 'asset-bond-pending',
      assetName: 'RWA 债券 2024-002（待上架）',
      category: 'FINANCIAL_AUDIT',
      level: 'STANDARD',
      status: 'PENDING',
      applicantDid: 'did:natp:node:law-alliance-shanghai',
      applicantName: '上海律盟律师事务所',
      createdAt: new Date(now.getTime() - 2 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 2 * oneDay).toISOString(),
      expectedBy: new Date(now.getTime() + 10 * oneDay).toISOString(),
      target: {
        type: 'ASSET',
        uri: 'natp://law-alliance-shanghai/contracts/2024/rwa-bond-002.pdf',
      },
      timeline: [
        { timestamp: new Date(now.getTime() - 2 * oneDay).toISOString(), event: '提交申请' },
      ],
    },
    {
      id: 'er-005',
      assetId: 'asset-fund-equity-a',
      assetName: '某某股权基金 A',
      category: 'COMPLIANCE_CHECK',
      level: 'FULL',
      status: 'ADDITIONAL_INFO',
      applicantDid: 'did:natp:node:accounting-beijing',
      applicantName: '北京天信会计师事务所',
      expertDid: 'did:natp:expert:compliance-def',
      expertName: '合规咨询公司 DEF',
      createdAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * oneDay).toISOString(),
      target: {
        type: 'ASSET',
        uri: 'natp://accounting-beijing/funds/equity-a.pdf',
      },
      expert: {
        did: 'did:natp:expert:compliance-def',
        name: '合规咨询公司 DEF',
        type: 'INDUSTRY',
        reputation: 90,
      },
      timeline: [
        { timestamp: new Date(now.getTime() - 5 * oneDay).toISOString(), event: '提交申请' },
        { timestamp: new Date(now.getTime() - 4 * oneDay).toISOString(), event: '专家接受' },
        { timestamp: new Date(now.getTime() - 3 * oneDay).toISOString(), event: '开始审核' },
        { timestamp: new Date(now.getTime() - 1 * oneDay).toISOString(), event: '需补充材料', details: '请提供更新的投资者适当性管理制度文件' },
      ],
      additionalInfoRequest: {
        requestedAt: new Date(now.getTime() - 1 * oneDay).toISOString(),
        message: '请提供更新的投资者适当性管理制度文件',
        requiredItems: ['投资者适当性管理制度', '风险揭示书模板'],
      },
    },
  ]

  sampleRequests.forEach((r) => mockEndorsementRequests.set(r.id, r))
}

// Mock 背书 VCs
function getMockEndorsementVCs(assetId: string): EndorsementVCListItem[] {
  initMockEndorsementRequests()
  const vcs: EndorsementVCListItem[] = []
  const now = new Date()

  mockEndorsementRequests.forEach((req) => {
    if (req.assetId === assetId && req.status === 'ISSUED' && req.result) {
      vcs.push({
        id: `vc-${req.id}`,
        category: req.category,
        level: req.level,
        conclusion: req.result.conclusion,
        summary: req.result.summary,
        expert: {
          did: req.expertDid!,
          name: req.expertName!,
          type: req.expert?.type || 'LEGAL',
          reputation: req.expert?.reputation,
        },
        issuedAt: req.updatedAt,
        expiresAt: new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000).toISOString(),
        status: 'VALID',
      })
    }
  })

  return vcs
}

// ============================================================================
// API
// ============================================================================

export const endorsementsApi = {
  /**
   * 获取背书申请列表
   */
  async list(params?: EndorsementRequestListParams): Promise<PaginatedResponse<EndorsementRequestListItem>> {
    if (IS_MOCK) {
      await mockDelay(400)
      initMockEndorsementRequests()

      let items = Array.from(mockEndorsementRequests.values()) as EndorsementRequestListItem[]

      if (params?.status && params.status.length > 0) {
        items = items.filter((r) => (params!.status as EndorsementRequestStatus[]).includes(r.status))
      }
      if (params?.category && params.category.length > 0) {
        items = items.filter((r) => (params!.category as EndorsementCategory[]).includes(r.category))
      }
      if (params?.assetId) {
        items = items.filter((r) => r.assetId === params.assetId)
      }
      if (params?.search && params.search.trim().length >= 2) {
        const q = params.search.toLowerCase()
        items = items.filter(
          (r) =>
            r.assetName.toLowerCase().includes(q) ||
            (r.expertName && r.expertName.toLowerCase().includes(q)) ||
            (r.applicantName && r.applicantName.toLowerCase().includes(q))
        )
      }

      // 按更新时间倒序
      items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

      const page = params?.page ?? 1
      const pageSize = params?.pageSize ?? 20
      const offset = (page - 1) * pageSize
      const data = items.slice(offset, offset + pageSize)

      return {
        data,
        pagination: {
          total: items.length,
          limit: pageSize,
          offset,
          hasMore: offset + pageSize < items.length,
        },
      }
    }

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
    if (IS_MOCK) {
      await mockDelay(300)
      initMockEndorsementRequests()
      const request = mockEndorsementRequests.get(id)
      if (!request) {
        throw Object.assign(new Error('背书申请不存在'), { code: 'NOT_FOUND', response: { status: 404 } })
      }
      return request
    }

    const res = await apiClient.get<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}`)
    return res.data.data
  },

  /**
   * 创建背书申请
   */
  async create(payload: CreateEndorsementRequestPayload): Promise<EndorsementRequest> {
    if (IS_MOCK) {
      await mockDelay(500)
      initMockEndorsementRequests()

      const now = new Date()
      const newRequest: EndorsementRequest = {
        id: `er-${Date.now()}`,
        assetId: payload.assetId,
        assetName: `资产 ${payload.assetId}`,
        category: payload.category,
        level: payload.level,
        status: 'PENDING',
        applicantDid: 'did:natp:node:current-user',
        applicantName: '当前用户机构',
        expertDid: payload.expertDid,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        expectedBy: payload.expectedBy,
        target: {
          type: 'ASSET',
          uri: `natp://current-user/assets/${payload.assetId}`,
        },
        scope: payload.scope,
        timeline: [
          { timestamp: now.toISOString(), event: '提交申请', actor: '当前用户机构' },
        ],
      }

      mockEndorsementRequests.set(newRequest.id, newRequest)
      return newRequest
    }

    const res = await apiClient.post<{ data: EndorsementRequest }>('/endorsements', payload)
    return res.data.data
  },

  /**
   * 专家接受背书申请
   */
  async accept(id: string): Promise<EndorsementRequest> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockEndorsementRequests()
      const request = mockEndorsementRequests.get(id)
      if (!request) throw new Error('申请不存在')
      request.status = 'ACCEPTED'
      request.updatedAt = new Date().toISOString()
      request.timeline.push({
        timestamp: new Date().toISOString(),
        event: '专家接受',
        actor: request.expertName,
      })
      return request
    }

    const res = await apiClient.post<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}/accept`)
    return res.data.data
  },

  /**
   * 专家拒绝背书申请
   */
  async reject(id: string, reason?: string): Promise<EndorsementRequest> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockEndorsementRequests()
      const request = mockEndorsementRequests.get(id)
      if (!request) throw new Error('申请不存在')
      request.status = 'REJECTED'
      request.updatedAt = new Date().toISOString()
      request.timeline.push({
        timestamp: new Date().toISOString(),
        event: '专家拒绝',
        actor: request.expertName,
        details: reason,
      })
      return request
    }

    const res = await apiClient.post<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}/reject`, { reason })
    return res.data.data
  },

  /**
   * 专家开始审核
   */
  async startReview(id: string): Promise<EndorsementRequest> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockEndorsementRequests()
      const request = mockEndorsementRequests.get(id)
      if (!request) throw new Error('申请不存在')
      request.status = 'IN_REVIEW'
      request.updatedAt = new Date().toISOString()
      request.timeline.push({
        timestamp: new Date().toISOString(),
        event: '开始审核',
        actor: request.expertName,
      })
      return request
    }

    const res = await apiClient.post<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}/start-review`)
    return res.data.data
  },

  /**
   * 专家请求补充材料
   */
  async requestAdditionalInfo(payload: RequestAdditionalInfoPayload): Promise<EndorsementRequest> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockEndorsementRequests()
      const request = mockEndorsementRequests.get(payload.requestId)
      if (!request) throw new Error('申请不存在')
      request.status = 'ADDITIONAL_INFO'
      request.updatedAt = new Date().toISOString()
      request.additionalInfoRequest = {
        requestedAt: new Date().toISOString(),
        message: payload.message,
        requiredItems: payload.requiredItems,
      }
      request.timeline.push({
        timestamp: new Date().toISOString(),
        event: '需补充材料',
        actor: request.expertName,
        details: payload.message,
      })
      return request
    }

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
    if (IS_MOCK) {
      await mockDelay(500)
      initMockEndorsementRequests()
      const request = mockEndorsementRequests.get(payload.requestId)
      if (!request) throw new Error('申请不存在')

      request.status = 'ISSUED'
      request.updatedAt = new Date().toISOString()
      request.result = {
        conclusion: payload.conclusion,
        summary: payload.summary,
        findings: payload.findings,
        recommendations: payload.recommendations,
        limitations: payload.limitations,
      }
      request.manifestRoot = '0x' + Array(64).fill('0').map(() => Math.floor(Math.random() * 16).toString(16)).join('')
      request.timeline.push({
        timestamp: new Date().toISOString(),
        event: '背书签发',
        actor: request.expertName,
      })
      return request
    }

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
    if (IS_MOCK) {
      await mockDelay(300)
      return getMockEndorsementVCs(assetId)
    }

    const res = await apiClient.get<{ data: EndorsementVCListItem[] }>(
      `/assets/${encodeURIComponent(assetId)}/endorsements`
    )
    return res.data.data
  },

  /**
   * 取消背书申请
   */
  async cancel(id: string): Promise<EndorsementRequest> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockEndorsementRequests()
      const request = mockEndorsementRequests.get(id)
      if (!request) throw new Error('申请不存在')
      request.status = 'CANCELLED'
      request.updatedAt = new Date().toISOString()
      request.timeline.push({
        timestamp: new Date().toISOString(),
        event: '已取消',
        actor: request.applicantName,
      })
      return request
    }

    const res = await apiClient.post<{ data: EndorsementRequest }>(`/endorsements/${encodeURIComponent(id)}/cancel`)
    return res.data.data
  },
}
