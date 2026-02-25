/**
 * 资产模块类型定义
 * @see docs/design/asset-management/01-types.md
 */

// ============================================================================
// 资产列表项
// ============================================================================

export interface AssetListItem {
  id: string
  name: string
  type: AssetType
  status: AssetStatus
  issuerDid: string
  issuerName?: string
  complianceStatus: ComplianceStatus
  summary?: string
  accreditedOnly?: boolean
  projectId: string
  projectName: string
  createdAt: string
  updatedAt?: string
}

export type AssetType =
  | 'BOND'
  | 'EQUITY'
  | 'FUND'
  | 'REAL_ESTATE'
  | 'OTHER'

export const ASSET_TYPE_CONFIG: Record<
  AssetType,
  { label: string; labelEn: string; description: string }
> = {
  BOND: {
    label: '债券',
    labelEn: 'Bond',
    description: '固定收益类债券',
  },
  EQUITY: {
    label: '股权',
    labelEn: 'Equity',
    description: '股权类资产',
  },
  FUND: {
    label: '基金',
    labelEn: 'Fund',
    description: '基金份额',
  },
  REAL_ESTATE: {
    label: '不动产',
    labelEn: 'Real Estate',
    description: '不动产收益权',
  },
  OTHER: {
    label: '其他',
    labelEn: 'Other',
    description: '其他 RWA 资产',
  },
}

export type AssetStatus =
  | 'ACTIVE'
  | 'PENDING'
  | 'SUSPENDED'
  | 'CLOSED'

export const ASSET_STATUS_CONFIG: Record<
  AssetStatus,
  { label: string; color: string; bgColor: string }
> = {
  ACTIVE: {
    label: '在售',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
  },
  PENDING: {
    label: '待上架',
    color: 'text-yellow-800',
    bgColor: 'bg-yellow-100',
  },
  SUSPENDED: {
    label: '已暂停',
    color: 'text-orange-800',
    bgColor: 'bg-orange-100',
  },
  CLOSED: {
    label: '已结束',
    color: 'text-gray-800',
    bgColor: 'bg-gray-100',
  },
}

export type ComplianceStatus =
  | 'VERIFIED'
  | 'PENDING'
  | 'REJECTED'

export const COMPLIANCE_STATUS_CONFIG: Record<
  ComplianceStatus,
  { label: string; color: string; bgColor: string }
> = {
  VERIFIED: {
    label: '已合规',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
  },
  PENDING: {
    label: '审核中',
    color: 'text-yellow-800',
    bgColor: 'bg-yellow-100',
  },
  REJECTED: {
    label: '未通过',
    color: 'text-red-800',
    bgColor: 'bg-red-100',
  },
}

// ============================================================================
// 资产详情
// ============================================================================

export interface AssetIssuerInfo {
  did: string
  name: string
  nameEn?: string
  jurisdiction?: string
}

export interface AssetDetail extends AssetListItem {
  description?: string
  issuer?: AssetIssuerInfo
  complianceNote?: string
  requiredKycLevel?: 'BASIC' | 'STANDARD' | 'ACCREDITED'
  assetUri?: string
}

// ============================================================================
// API 请求
// ============================================================================

export interface AssetListRequest {
  page?: number
  pageSize?: number
  status?: AssetStatus[]
  type?: AssetType[]
  issuer?: string
  projectId?: string
  search?: string
  sortBy?: 'createdAt' | 'name' | 'updatedAt'
  sortOrder?: 'asc' | 'desc'
}

// ============================================================================
// 发行方资产清单 (Manifest)
// ============================================================================

export interface ManifestEntry {
  path: string
  sha256: string
  size: number
  assetId?: string
}

export type ManifestAnchorStatus = 'pending' | 'confirmed' | 'failed'

export interface IssuerAssetManifest {
  issuerDid: string
  issuerName?: string
  manifestId: string
  manifestRoot: string
  anchorStatus: ManifestAnchorStatus
  blockNumber?: number
  anchoredAt?: string
  submittedAt: string
  entries: ManifestEntry[]
  totalEntries: number
}

export interface IssuerManifestSummary {
  manifestId: string
  manifestRoot: string
  anchorStatus: ManifestAnchorStatus
  anchoredAt?: string
  submittedAt: string
  totalEntries: number
}

// ============================================================================
// 资产登记申请
// ============================================================================

export type AssetRegistrationStatus =
  | 'DRAFT'
  | 'PENDING_ENDORSEMENT'
  | 'IN_REVIEW'
  | 'ADDITIONAL_INFO'
  | 'FILES_LOCKED'
  | 'ANCHORING'
  | 'READY'
  | 'ACTIVE'
  | 'REJECTED'
  | 'CANCELLED'

export const ASSET_REGISTRATION_STATUS_CONFIG: Record<
  AssetRegistrationStatus,
  { label: string; color: string; bgColor: string; filesEditable: boolean }
> = {
  DRAFT: {
    label: '草稿',
    color: 'text-gray-800',
    bgColor: 'bg-gray-100',
    filesEditable: true,
  },
  PENDING_ENDORSEMENT: {
    label: '待分配专家',
    color: 'text-yellow-800',
    bgColor: 'bg-yellow-100',
    filesEditable: true,
  },
  IN_REVIEW: {
    label: '专家审核中',
    color: 'text-purple-800',
    bgColor: 'bg-purple-100',
    filesEditable: true,
  },
  ADDITIONAL_INFO: {
    label: '需补充材料',
    color: 'text-orange-800',
    bgColor: 'bg-orange-100',
    filesEditable: true,
  },
  FILES_LOCKED: {
    label: '文件已锁定',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
    filesEditable: false,
  },
  ANCHORING: {
    label: '锚定中',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
    filesEditable: false,
  },
  READY: {
    label: '待公示',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
    filesEditable: false,
  },
  ACTIVE: {
    label: '已公示',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
    filesEditable: false,
  },
  REJECTED: {
    label: '已拒绝',
    color: 'text-red-800',
    bgColor: 'bg-red-100',
    filesEditable: false,
  },
  CANCELLED: {
    label: '已取消',
    color: 'text-gray-800',
    bgColor: 'bg-gray-100',
    filesEditable: false,
  },
}

export interface AssetRegistrationFile {
  id: string
  name: string
  path: string
  size: number
  mimeType: string
  sha256?: string
  uploadedAt: string
  category?: 'CONTRACT' | 'PROOF' | 'REPORT' | 'OTHER'
}

export interface AssetRegistrationListItem {
  id: string
  name: string
  type: AssetType
  status: AssetRegistrationStatus
  issuerDid: string
  issuerName?: string
  projectId: string
  projectName: string
  filesCount: number
  createdAt: string
  updatedAt: string
}

export interface AssetRegistration extends AssetRegistrationListItem {
  description?: string
  summary?: string
  estimatedValue?: string
  currency?: string

  // 文件列表
  files: AssetRegistrationFile[]

  // Manifest 信息（文件锁定后）
  manifestRoot?: string
  manifestAnchorStatus?: ManifestAnchorStatus
  manifestBlockNumber?: number
  manifestAnchoredAt?: string

  // 背书进度
  endorsementRequests?: {
    id: string
    category: string
    status: string
    expertName?: string
  }[]

  // 时间线
  timeline?: AssetRegistrationTimelineEvent[]
}

export interface AssetRegistrationTimelineEvent {
  timestamp: string
  event: string
  actor?: string
  details?: string
}

export interface CreateAssetRegistrationPayload {
  name: string
  type: AssetType
  projectId: string
  description?: string
  summary?: string
  estimatedValue?: string
  currency?: string
}

export interface UpdateAssetRegistrationPayload {
  name?: string
  type?: AssetType
  description?: string
  summary?: string
  estimatedValue?: string
  currency?: string
}

export interface AssetRegistrationListRequest {
  page?: number
  pageSize?: number
  status?: AssetRegistrationStatus[]
  type?: AssetType[]
  projectId?: string
  search?: string
}
