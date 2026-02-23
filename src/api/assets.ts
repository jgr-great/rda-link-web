import { apiClient, mockDelay, IS_MOCK } from './client'
import type {
  AssetListItem,
  AssetDetail,
  AssetListRequest,
  AssetStatus,
  AssetType,
  IssuerAssetManifest,
  ManifestEntry,
  AssetRegistration,
  AssetRegistrationListItem,
  AssetRegistrationListRequest,
  AssetRegistrationStatus,
  AssetRegistrationFile,
  CreateAssetRegistrationPayload,
  UpdateAssetRegistrationPayload,
} from '@/types/asset'
import type { PaginatedResponse } from '@/types'

// ============================================================================
// Mock Data
// ============================================================================

const mockAssets: Map<string, AssetDetail> = new Map()

function initMockAssets() {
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
      createdAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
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

function buildMockManifest(issuerDid: string, issuerName: string): IssuerAssetManifest {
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

// ============================================================================
// API
// ============================================================================

export const assetsApi = {
  /**
   * 获取资产列表
   */
  async list(params?: AssetListRequest): Promise<PaginatedResponse<AssetListItem>> {
    if (IS_MOCK) {
      await mockDelay(400)
      initMockAssets()

      let items = Array.from(mockAssets.values()) as AssetListItem[]

      if (params?.status && params.status.length > 0) {
        items = items.filter((a) => (params!.status as AssetStatus[]).includes(a.status))
      }
      if (params?.type && params.type.length > 0) {
        items = items.filter((a) => (params!.type as AssetType[]).includes(a.type))
      }
      if (params?.issuer) {
        items = items.filter((a) => a.issuerDid === params.issuer)
      }
      if (params?.search && params.search.trim().length >= 2) {
        const q = params.search.toLowerCase()
        items = items.filter(
          (a) =>
            a.name.toLowerCase().includes(q) ||
            (a.summary && a.summary.toLowerCase().includes(q)) ||
            (a.issuerName && a.issuerName.toLowerCase().includes(q))
        )
      }

      const sortBy = params?.sortBy || 'createdAt'
      const sortOrder = params?.sortOrder || 'desc'
      items.sort((a, b) => {
        let aVal: string | number = ''
        let bVal: string | number = ''
        if (sortBy === 'name') {
          aVal = a.name
          bVal = b.name
        } else if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
          aVal = (a[sortBy] || a.createdAt) as string
          bVal = (b[sortBy] || b.createdAt) as string
        }
        const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
        return sortOrder === 'asc' ? cmp : -cmp
      })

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

    const res = await apiClient.get<{ data: PaginatedResponse<AssetListItem> }>('/assets', {
      params: {
        page: params?.page,
        pageSize: params?.pageSize,
        status: params?.status?.join(','),
        type: params?.type?.join(','),
        issuer: params?.issuer,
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
    if (IS_MOCK) {
      await mockDelay(300)
      initMockAssets()
      const asset = mockAssets.get(id)
      if (!asset) {
        throw Object.assign(new Error('资产不存在'), { code: 'NOT_FOUND', response: { status: 404 } })
      }
      return asset
    }

    const res = await apiClient.get<{ data: AssetDetail }>(`/assets/${encodeURIComponent(id)}`)
    return res.data.data
  },

  /**
   * 获取发行方资产清单 (Manifest)
   */
  async getManifestByIssuer(issuerDid: string): Promise<IssuerAssetManifest | null> {
    if (IS_MOCK) {
      await mockDelay(350)
      initMockAssets()
      const first = Array.from(mockAssets.values()).find((a) => a.issuerDid === issuerDid)
      if (!first) return null
      const name = first.issuerName || first.issuer?.name || '发行方'
      return buildMockManifest(issuerDid, name)
    }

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
    if (IS_MOCK) {
      await mockDelay(400)
      initMockRegistrations()

      let items = Array.from(mockRegistrations.values()) as AssetRegistrationListItem[]

      if (params?.status && params.status.length > 0) {
        items = items.filter((r) => (params!.status as AssetRegistrationStatus[]).includes(r.status))
      }
      if (params?.type && params.type.length > 0) {
        items = items.filter((r) => (params!.type as AssetType[]).includes(r.type))
      }
      if (params?.search && params.search.trim().length >= 2) {
        const q = params.search.toLowerCase()
        items = items.filter(
          (r) =>
            r.name.toLowerCase().includes(q) ||
            (r.issuerName && r.issuerName.toLowerCase().includes(q))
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

    const res = await apiClient.get<{ data: PaginatedResponse<AssetRegistrationListItem> }>('/assets/registrations', {
      params: {
        page: params?.page,
        pageSize: params?.pageSize,
        status: params?.status?.join(','),
        type: params?.type?.join(','),
        search: params?.search,
      },
    })
    return res.data.data
  },

  /**
   * 获取资产登记申请详情
   */
  async getRegistration(id: string): Promise<AssetRegistration> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockRegistrations()
      const reg = mockRegistrations.get(id)
      if (!reg) {
        throw Object.assign(new Error('资产登记申请不存在'), { code: 'NOT_FOUND', response: { status: 404 } })
      }
      return reg
    }

    const res = await apiClient.get<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}`)
    return res.data.data
  },

  /**
   * 创建资产登记申请
   */
  async createRegistration(payload: CreateAssetRegistrationPayload): Promise<AssetRegistration> {
    if (IS_MOCK) {
      await mockDelay(500)
      initMockRegistrations()

      const now = new Date()
      const newReg: AssetRegistration = {
        id: `reg-${Date.now()}`,
        name: payload.name,
        type: payload.type,
        status: 'DRAFT',
        issuerDid: 'did:natp:node:current-user',
        issuerName: '当前用户机构',
        filesCount: 0,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
        description: payload.description,
        summary: payload.summary,
        estimatedValue: payload.estimatedValue,
        currency: payload.currency,
        files: [],
        timeline: [
          { timestamp: now.toISOString(), event: '创建草稿', actor: '当前用户' },
        ],
      }

      mockRegistrations.set(newReg.id, newReg)
      return newReg
    }

    const res = await apiClient.post<{ data: AssetRegistration }>('/assets/registrations', payload)
    return res.data.data
  },

  /**
   * 更新资产登记申请
   */
  async updateRegistration(id: string, payload: UpdateAssetRegistrationPayload): Promise<AssetRegistration> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockRegistrations()
      const reg = mockRegistrations.get(id)
      if (!reg) throw new Error('资产登记申请不存在')

      if (payload.name !== undefined) reg.name = payload.name
      if (payload.type !== undefined) reg.type = payload.type
      if (payload.description !== undefined) reg.description = payload.description
      if (payload.summary !== undefined) reg.summary = payload.summary
      if (payload.estimatedValue !== undefined) reg.estimatedValue = payload.estimatedValue
      if (payload.currency !== undefined) reg.currency = payload.currency
      reg.updatedAt = new Date().toISOString()

      return reg
    }

    const res = await apiClient.patch<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}`, payload)
    return res.data.data
  },

  /**
   * 上传文件到资产登记申请
   */
  async uploadFile(registrationId: string, file: File, category?: string): Promise<AssetRegistrationFile> {
    if (IS_MOCK) {
      await mockDelay(800)
      initMockRegistrations()
      const reg = mockRegistrations.get(registrationId)
      if (!reg) throw new Error('资产登记申请不存在')

      const newFile: AssetRegistrationFile = {
        id: `file-${Date.now()}`,
        name: file.name,
        path: `/uploads/${registrationId}/${file.name}`,
        size: file.size,
        mimeType: file.type || 'application/octet-stream',
        uploadedAt: new Date().toISOString(),
        category: category as AssetRegistrationFile['category'],
      }

      reg.files.push(newFile)
      reg.filesCount = reg.files.length
      reg.updatedAt = new Date().toISOString()

      return newFile
    }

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
    if (IS_MOCK) {
      await mockDelay(300)
      initMockRegistrations()
      const reg = mockRegistrations.get(registrationId)
      if (!reg) throw new Error('资产登记申请不存在')

      reg.files = reg.files.filter((f) => f.id !== fileId)
      reg.filesCount = reg.files.length
      reg.updatedAt = new Date().toISOString()
      return
    }

    await apiClient.delete(`/assets/registrations/${encodeURIComponent(registrationId)}/files/${encodeURIComponent(fileId)}`)
  },

  /**
   * 提交资产登记申请（进入待分配专家状态）
   */
  async submitRegistration(id: string): Promise<AssetRegistration> {
    if (IS_MOCK) {
      await mockDelay(400)
      initMockRegistrations()
      const reg = mockRegistrations.get(id)
      if (!reg) throw new Error('资产登记申请不存在')

      reg.status = 'PENDING_ENDORSEMENT'
      reg.updatedAt = new Date().toISOString()
      reg.timeline?.push({
        timestamp: new Date().toISOString(),
        event: '提交申请',
        actor: '当前用户',
      })

      return reg
    }

    const res = await apiClient.post<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}/submit`)
    return res.data.data
  },

  /**
   * 锁定文件并构建 Manifest
   */
  async lockFilesAndBuildManifest(id: string): Promise<AssetRegistration> {
    if (IS_MOCK) {
      await mockDelay(1000)
      initMockRegistrations()
      const reg = mockRegistrations.get(id)
      if (!reg) throw new Error('资产登记申请不存在')

      reg.status = 'FILES_LOCKED'
      reg.updatedAt = new Date().toISOString()
      reg.timeline?.push({
        timestamp: new Date().toISOString(),
        event: '文件已锁定',
      })

      // 模拟构建 Manifest
      await mockDelay(500)
      reg.status = 'ANCHORING'
      reg.manifestRoot = '0x' + Array(64).fill('0').map(() => Math.floor(Math.random() * 16).toString(16)).join('')
      reg.timeline?.push({
        timestamp: new Date().toISOString(),
        event: '开始锚定 Manifest',
      })

      // 模拟锚定完成
      await mockDelay(500)
      reg.status = 'READY'
      reg.manifestAnchorStatus = 'confirmed'
      reg.manifestBlockNumber = Math.floor(Math.random() * 100000) + 10000
      reg.manifestAnchoredAt = new Date().toISOString()
      reg.timeline?.push({
        timestamp: new Date().toISOString(),
        event: 'Manifest 锚定完成',
        details: `区块号 ${reg.manifestBlockNumber}`,
      })

      return reg
    }

    const res = await apiClient.post<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}/lock-and-anchor`)
    return res.data.data
  },

  /**
   * 取消资产登记申请
   */
  async cancelRegistration(id: string): Promise<AssetRegistration> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockRegistrations()
      const reg = mockRegistrations.get(id)
      if (!reg) throw new Error('资产登记申请不存在')

      reg.status = 'CANCELLED'
      reg.updatedAt = new Date().toISOString()
      reg.timeline?.push({
        timestamp: new Date().toISOString(),
        event: '已取消',
        actor: '当前用户',
      })

      return reg
    }

    const res = await apiClient.post<{ data: AssetRegistration }>(`/assets/registrations/${encodeURIComponent(id)}/cancel`)
    return res.data.data
  },
}

// ============================================================================
// 资产登记 Mock 数据
// ============================================================================

const mockRegistrations: Map<string, AssetRegistration> = new Map()

function initMockRegistrations() {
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
