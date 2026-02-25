import type { EndorsementRequest, EndorsementVCListItem } from '@/types/endorsement'

// ─── Mock Data Storage ────────────────────────────────────────────────────

export const mockEndorsementRequests: Map<string, EndorsementRequest> = new Map()

// ─── Init ──────────────────────────────────────────────────────────────────

export function initMockEndorsementRequests() {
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

// ─── Mock 背书 VCs ────────────────────────────────────────────────────────

export function getMockEndorsementVCs(assetId: string): EndorsementVCListItem[] {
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
