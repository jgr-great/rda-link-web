import type {
  AssetDetail,
  AssetRegistration,
  AssetRegistrationFile,
  IssuerAssetManifest,
  ManifestEntry,
} from '@/types/asset'

// ─── Mock Data Storage ────────────────────────────────────────────────────

export const mockAssets: Map<string, AssetDetail> = new Map()
export const mockRegistrations: Map<string, AssetRegistration> = new Map()

// ─── Init Assets ───────────────────────────────────────────────────────────

export function initMockAssets() {
  if (mockAssets.size > 0) return

  const now = new Date()
  const oneDay = 24 * 60 * 60 * 1000

  const sampleAssets: AssetDetail[] = [
    {
      id: 'asset-rwa-bond-001',
      name: 'RWA 债券 2024-001',
      type: 'BOND',
      status: 'ACTIVE',
      issuerDid: 'did:natp:node:law-alliance-shanghai',
      issuerName: '上海律盟律师事务所',
      complianceStatus: 'VERIFIED',
      summary: '2024 年第一期不动产收益权债券，期限 2 年。',
      accreditedOnly: false,
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      createdAt: new Date(now.getTime() - 30 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 2 * oneDay).toISOString(),
      description: '本产品为不动产收益权支持的固定收益类 RWA 债券，已通过法律与合规审核。',
      issuer: {
        did: 'did:natp:node:law-alliance-shanghai',
        name: '上海律盟律师事务所',
        nameEn: 'Law Alliance Shanghai',
        jurisdiction: '上海市',
      },
      complianceNote: '已完成法律意见书与合规核验。',
      requiredKycLevel: 'STANDARD',
      assetUri: 'natp://law-alliance-shanghai/contracts/2024/rwa-bond-001.pdf',
    },
    {
      id: 'asset-fund-equity-a',
      name: '某某股权基金 A',
      type: 'FUND',
      status: 'ACTIVE',
      issuerDid: 'did:natp:node:accounting-beijing',
      issuerName: '北京天信会计师事务所',
      complianceStatus: 'VERIFIED',
      summary: '股权类 RWA 基金，面向合格投资者。',
      accreditedOnly: true,
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      createdAt: new Date(now.getTime() - 45 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
      description: '本基金投资于经合规审核的不动产与收益权项目，仅限合格投资者认购。',
      issuer: {
        did: 'did:natp:node:accounting-beijing',
        name: '北京天信会计师事务所',
        nameEn: 'Tianxin Accounting Beijing',
        jurisdiction: '北京市',
      },
      complianceNote: '已通过财务审计与合规核验。',
      requiredKycLevel: 'ACCREDITED',
      assetUri: 'natp://accounting-beijing/funds/equity-a.pdf',
    },
    {
      id: 'asset-re-002',
      name: '商业地产收益权 002',
      type: 'REAL_ESTATE',
      status: 'ACTIVE',
      issuerDid: 'did:natp:node:law-alliance-shanghai',
      issuerName: '上海律盟律师事务所',
      complianceStatus: 'VERIFIED',
      summary: '某商业综合体收益权份额。',
      accreditedOnly: false,
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      createdAt: new Date(now.getTime() - 20 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * oneDay).toISOString(),
      description: '商业地产收益权 RWA 产品，已具备法律与估值背书。',
      issuer: {
        did: 'did:natp:node:law-alliance-shanghai',
        name: '上海律盟律师事务所',
        jurisdiction: '上海市',
      },
      complianceNote: '法律与估值审核已通过。',
      requiredKycLevel: 'STANDARD',
    },
    {
      id: 'asset-bond-pending',
      name: 'RWA 债券 2024-002（待上架）',
      type: 'BOND',
      status: 'PENDING',
      issuerDid: 'did:natp:node:law-alliance-shanghai',
      issuerName: '上海律盟律师事务所',
      complianceStatus: 'PENDING',
      summary: '第二期债券，审核中。',
      accreditedOnly: false,
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      createdAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
      issuer: {
        did: 'did:natp:node:law-alliance-shanghai',
        name: '上海律盟律师事务所',
        jurisdiction: '上海市',
      },
      requiredKycLevel: 'STANDARD',
    },
    {
      id: 'asset-bond-suspended',
      name: 'RWA 债券 2024-003（已暂停）',
      type: 'BOND',
      status: 'SUSPENDED',
      issuerDid: 'did:natp:node:law-alliance-shanghai',
      issuerName: '上海律盟律师事务所',
      complianceStatus: 'VERIFIED',
      summary: '因合规复核暂停销售。',
      accreditedOnly: false,
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      createdAt: new Date(now.getTime() - 60 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 10 * oneDay).toISOString(),
      issuer: {
        did: 'did:natp:node:law-alliance-shanghai',
        name: '上海律盟律师事务所',
        jurisdiction: '上海市',
      },
      requiredKycLevel: 'STANDARD',
    },
    {
      id: 'asset-equity-x',
      name: '某某科技股权 X',
      type: 'EQUITY',
      status: 'CLOSED',
      issuerDid: 'did:natp:node:accounting-beijing',
      issuerName: '北京天信会计师事务所',
      complianceStatus: 'VERIFIED',
      summary: '已结束募集的股权类产品。',
      accreditedOnly: true,
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      createdAt: new Date(now.getTime() - 90 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 30 * oneDay).toISOString(),
      issuer: {
        did: 'did:natp:node:accounting-beijing',
        name: '北京天信会计师事务所',
        jurisdiction: '北京市',
      },
      requiredKycLevel: 'ACCREDITED',
    },
  ]

  sampleAssets.forEach((a) => mockAssets.set(a.id, a))
}

// ─── Build Mock Manifest ───────────────────────────────────────────────────

export function buildMockManifest(issuerDid: string, issuerName: string): IssuerAssetManifest {
  const now = new Date()
  const entries: ManifestEntry[] = [
    { path: '/contracts/2024/rwa-bond-001.pdf', sha256: 'a1b2c3d4e5f6', size: 1048576, assetId: 'asset-rwa-bond-001' },
    { path: '/contracts/2024/rwa-bond-002-draft.pdf', sha256: 'f6e5d4c3b2a1', size: 524288 },
    { path: '/funds/equity-a.pdf', sha256: '1234567890ab', size: 2097152, assetId: 'asset-fund-equity-a' },
  ]
  return {
    issuerDid,
    issuerName,
    manifestId: `mf-${issuerDid.replace(/:/g, '-')}-${now.getTime()}`,
    manifestRoot: `0x${Array(64).fill('a').join('')}`,
    anchorStatus: 'confirmed',
    blockNumber: 12345,
    anchoredAt: new Date(now.getTime() - 3600000).toISOString(),
    submittedAt: new Date(now.getTime() - 7200000).toISOString(),
    entries,
    totalEntries: entries.length,
  }
}

// ─── Init Registrations ────────────────────────────────────────────────────

export function initMockRegistrations() {
  if (mockRegistrations.size > 0) return

  const now = new Date()
  const oneDay = 24 * 60 * 60 * 1000

  const sampleFiles: AssetRegistrationFile[] = [
    {
      id: 'file-001',
      name: 'rwa-bond-contract.pdf',
      path: '/contracts/2024/rwa-bond-contract.pdf',
      size: 1048576,
      mimeType: 'application/pdf',
      uploadedAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
      category: 'CONTRACT',
    },
    {
      id: 'file-002',
      name: 'business-license.pdf',
      path: '/docs/business-license.pdf',
      size: 524288,
      mimeType: 'application/pdf',
      uploadedAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
      category: 'PROOF',
    },
    {
      id: 'file-003',
      name: 'financial-report-2024.pdf',
      path: '/reports/financial-report-2024.pdf',
      size: 2097152,
      mimeType: 'application/pdf',
      uploadedAt: new Date(now.getTime() - 4 * oneDay).toISOString(),
      category: 'REPORT',
    },
  ]

  const sampleRegs: AssetRegistration[] = [
    {
      id: 'reg-001',
      name: 'RWA 债券 2024-003',
      type: 'BOND',
      status: 'DRAFT',
      issuerDid: 'did:natp:node:law-alliance-shanghai',
      issuerName: '上海律盟律师事务所',
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      filesCount: 2,
      createdAt: new Date(now.getTime() - 2 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 1 * oneDay).toISOString(),
      description: '2024 年第三期 RWA 债券',
      summary: '固定收益类债券产品',
      estimatedValue: '5000000',
      currency: 'CNY',
      files: sampleFiles.slice(0, 2),
      timeline: [
        { timestamp: new Date(now.getTime() - 2 * oneDay).toISOString(), event: '创建草稿', actor: '张三' },
        { timestamp: new Date(now.getTime() - 1 * oneDay).toISOString(), event: '更新信息', actor: '张三' },
      ],
    },
    {
      id: 'reg-002',
      name: '商业地产收益权 003',
      type: 'REAL_ESTATE',
      status: 'IN_REVIEW',
      issuerDid: 'did:natp:node:law-alliance-shanghai',
      issuerName: '上海律盟律师事务所',
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      filesCount: 3,
      createdAt: new Date(now.getTime() - 10 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 3 * oneDay).toISOString(),
      description: '某商业综合体收益权份额',
      summary: '不动产收益权产品',
      estimatedValue: '10000000',
      currency: 'CNY',
      files: sampleFiles,
      endorsementRequests: [
        { id: 'er-temp-001', category: 'LEGAL_REVIEW', status: 'IN_REVIEW', expertName: 'ABC 律师事务所' },
      ],
      timeline: [
        { timestamp: new Date(now.getTime() - 10 * oneDay).toISOString(), event: '创建草稿' },
        { timestamp: new Date(now.getTime() - 8 * oneDay).toISOString(), event: '提交申请' },
        { timestamp: new Date(now.getTime() - 7 * oneDay).toISOString(), event: '分配专家' },
        { timestamp: new Date(now.getTime() - 3 * oneDay).toISOString(), event: '专家开始审核' },
      ],
    },
    {
      id: 'reg-003',
      name: '某某股权基金 B',
      type: 'FUND',
      status: 'READY',
      issuerDid: 'did:natp:node:accounting-beijing',
      issuerName: '北京天信会计师事务所',
      projectId: 'scope-proj-alpha',
      projectName: 'Project Alpha',
      filesCount: 3,
      createdAt: new Date(now.getTime() - 20 * oneDay).toISOString(),
      updatedAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
      description: '股权类 RWA 基金产品',
      estimatedValue: '20000000',
      currency: 'CNY',
      files: sampleFiles,
      manifestRoot: '0xdef456789abc0123def456789abc0123def456789abc0123def456789abc0123',
      manifestAnchorStatus: 'confirmed',
      manifestBlockNumber: 54321,
      manifestAnchoredAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
      endorsementRequests: [
        { id: 'er-temp-002', category: 'LEGAL_REVIEW', status: 'ISSUED', expertName: 'ABC 律师事务所' },
        { id: 'er-temp-003', category: 'FINANCIAL_AUDIT', status: 'ISSUED', expertName: '天信会计' },
      ],
      timeline: [
        { timestamp: new Date(now.getTime() - 20 * oneDay).toISOString(), event: '创建草稿' },
        { timestamp: new Date(now.getTime() - 18 * oneDay).toISOString(), event: '提交申请' },
        { timestamp: new Date(now.getTime() - 15 * oneDay).toISOString(), event: '专家审核通过' },
        { timestamp: new Date(now.getTime() - 10 * oneDay).toISOString(), event: '文件已锁定' },
        { timestamp: new Date(now.getTime() - 5 * oneDay).toISOString(), event: 'Manifest 锚定完成', details: '区块号 54321' },
      ],
    },
  ]

  sampleRegs.forEach((r) => mockRegistrations.set(r.id, r))
}
