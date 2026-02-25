/**
 * 背书模块类型定义
 * @see docs/design/asset-management/required.md
 */

// ============================================================================
// 背书类型与级别
// ============================================================================

export type EndorsementCategory =
  | 'LEGAL_REVIEW'
  | 'FINANCIAL_AUDIT'
  | 'VALUATION'
  | 'COMPLIANCE_CHECK'
  | 'SECURITY_AUDIT'
  | 'QUALITY_CERT'
  | 'CREDIT_RATING'

export const ENDORSEMENT_CATEGORY_CONFIG: Record<
  EndorsementCategory,
  { label: string; labelEn: string; description: string }
> = {
  LEGAL_REVIEW: {
    label: '法律审核',
    labelEn: 'Legal Review',
    description: '合同、协议的法律合规性',
  },
  FINANCIAL_AUDIT: {
    label: '财务审计',
    labelEn: 'Financial Audit',
    description: '财务报表、资金流向',
  },
  VALUATION: {
    label: '资产估值',
    labelEn: 'Valuation',
    description: '资产定价、价值评估',
  },
  COMPLIANCE_CHECK: {
    label: '合规检查',
    labelEn: 'Compliance Check',
    description: '监管合规、行业标准',
  },
  SECURITY_AUDIT: {
    label: '安全审计',
    labelEn: 'Security Audit',
    description: '代码审计、安全评估',
  },
  QUALITY_CERT: {
    label: '质量认证',
    labelEn: 'Quality Certification',
    description: '产品质量、服务标准',
  },
  CREDIT_RATING: {
    label: '信用评级',
    labelEn: 'Credit Rating',
    description: '主体信用、债项评级',
  },
}

export type EndorsementLevel =
  | 'PRELIMINARY'
  | 'STANDARD'
  | 'FULL'
  | 'CONTINUOUS'

export const ENDORSEMENT_LEVEL_CONFIG: Record<
  EndorsementLevel,
  { label: string; labelEn: string; description: string }
> = {
  PRELIMINARY: {
    label: '预览',
    labelEn: 'Preliminary',
    description: '初步审核意见，文档表面审查',
  },
  STANDARD: {
    label: '标准',
    labelEn: 'Standard',
    description: '常规专业意见，关键要素审核',
  },
  FULL: {
    label: '完整',
    labelEn: 'Full',
    description: '完整尽职调查，全面深入审核',
  },
  CONTINUOUS: {
    label: '持续',
    labelEn: 'Continuous',
    description: '持续监控背书，定期复核更新',
  },
}

export type EndorsementConclusion =
  | 'APPROVED'
  | 'CONDITIONAL'
  | 'QUALIFIED'
  | 'REJECTED'

export const ENDORSEMENT_CONCLUSION_CONFIG: Record<
  EndorsementConclusion,
  { label: string; color: string; bgColor: string; description: string }
> = {
  APPROVED: {
    label: '通过',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
    description: '符合专业标准，无重大问题',
  },
  CONDITIONAL: {
    label: '有条件通过',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
    description: '存在可接受的瑕疵或限制',
  },
  QUALIFIED: {
    label: '保留意见',
    color: 'text-yellow-800',
    bgColor: 'bg-yellow-100',
    description: '存在需关注的问题',
  },
  REJECTED: {
    label: '否定',
    color: 'text-red-800',
    bgColor: 'bg-red-100',
    description: '存在重大问题，不建议采信',
  },
}

// ============================================================================
// 背书申请状态
// ============================================================================

export type EndorsementRequestStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'IN_REVIEW'
  | 'ADDITIONAL_INFO'
  | 'COMPLETED'
  | 'ISSUED'
  | 'EXPIRED'
  | 'CANCELLED'

export const ENDORSEMENT_REQUEST_STATUS_CONFIG: Record<
  EndorsementRequestStatus,
  { label: string; color: string; bgColor: string }
> = {
  PENDING: {
    label: '待接受',
    color: 'text-yellow-800',
    bgColor: 'bg-yellow-100',
  },
  ACCEPTED: {
    label: '已接受',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
  },
  REJECTED: {
    label: '已拒绝',
    color: 'text-red-800',
    bgColor: 'bg-red-100',
  },
  IN_REVIEW: {
    label: '审核中',
    color: 'text-purple-800',
    bgColor: 'bg-purple-100',
  },
  ADDITIONAL_INFO: {
    label: '需补充材料',
    color: 'text-orange-800',
    bgColor: 'bg-orange-100',
  },
  COMPLETED: {
    label: '审核完成',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
  },
  ISSUED: {
    label: '已签发',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
  },
  EXPIRED: {
    label: '已过期',
    color: 'text-gray-800',
    bgColor: 'bg-gray-100',
  },
  CANCELLED: {
    label: '已取消',
    color: 'text-gray-800',
    bgColor: 'bg-gray-100',
  },
}

// ============================================================================
// 专家信息
// ============================================================================

export interface ExpertInfo {
  did: string
  name: string
  nameEn?: string
  type: 'LEGAL' | 'FINANCIAL' | 'VALUATION' | 'TECHNICAL' | 'INDUSTRY' | 'RATING'
  reputation?: number
  qualifications?: ExpertQualification[]
}

export interface ExpertQualification {
  type: 'LICENSE' | 'CERTIFICATION' | 'MEMBERSHIP'
  name: string
  issuer: string
  number?: string
  validUntil?: string
  verified: boolean
}

// ============================================================================
// 背书申请
// ============================================================================

export interface EndorsementRequestListItem {
  id: string
  assetId: string
  assetName: string
  category: EndorsementCategory
  level: EndorsementLevel
  status: EndorsementRequestStatus
  applicantDid: string
  applicantName?: string
  expertDid?: string
  expertName?: string
  createdAt: string
  updatedAt: string
  expectedBy?: string
}

export interface EndorsementRequest extends EndorsementRequestListItem {
  // 目标资产
  target: {
    type: 'ASSET'
    uri: string
    metadata?: {
      name: string
      value?: string
      currency?: string
    }
  }

  // 专家信息
  expert?: ExpertInfo

  // 审核范围
  scope?: string[]

  // 访问授权
  accessGrant?: {
    resources: string[]
    validFrom: string
    validUntil: string
    renderMode: 'CANVAS' | 'STREAM' | 'DOCUMENT'
    watermark: boolean
  }

  // 时间线
  timeline: EndorsementTimelineEvent[]

  // 补充材料请求
  additionalInfoRequest?: {
    requestedAt: string
    message: string
    requiredItems: string[]
  }

  // 结果（审核完成后）
  result?: {
    conclusion: EndorsementConclusion
    summary: string
    findings?: string[]
    recommendations?: string[]
    limitations?: string[]
    attachments?: { name: string; hash: string; size: number }[]
  }

  // 关联的 Manifest Root（签发时）
  manifestRoot?: string
}

export interface EndorsementTimelineEvent {
  timestamp: string
  event: string
  actor?: string
  details?: string
}

// ============================================================================
// 背书凭证 (Verifiable Credential)
// ============================================================================

export interface EndorsementVC {
  id: string
  type: ['VerifiableCredential', 'NatpEndorsement']
  issuer: {
    id: string
    name: string
    type: string
  }
  issuanceDate: string
  expirationDate?: string
  credentialSubject: {
    id: string  // asset URI
    type: 'ASSET'
    endorsement: {
      category: EndorsementCategory
      level: EndorsementLevel
      conclusion: EndorsementConclusion
      summary: string
      details?: {
        reviewScope?: string[]
        findings?: string[]
        recommendations?: string[]
        limitations?: string[]
      }
      attachments?: { name: string; hash: string; size: number }[]
    }
  }
  credentialStatus: {
    id: string
    type: string
    status: 'VALID' | 'REVOKED' | 'SUSPENDED'
  }
  proof: {
    type: string
    created: string
    verificationMethod: string
    proofPurpose: string
    jws: string
  }
  // 关联的 Manifest Root
  manifestRoot?: string
}

export interface EndorsementVCListItem {
  id: string
  category: EndorsementCategory
  level: EndorsementLevel
  conclusion: EndorsementConclusion
  summary: string
  expert: {
    did: string
    name: string
    type: string
    reputation?: number
  }
  issuedAt: string
  expiresAt?: string
  status: 'VALID' | 'REVOKED' | 'SUSPENDED' | 'EXPIRED'
}

// ============================================================================
// API 请求
// ============================================================================

export interface EndorsementRequestListParams {
  page?: number
  pageSize?: number
  status?: EndorsementRequestStatus[]
  category?: EndorsementCategory[]
  role?: 'applicant' | 'expert'  // 按角色筛选：申请方还是专家
  assetId?: string
  search?: string
}

export interface CreateEndorsementRequestPayload {
  assetId: string
  category: EndorsementCategory
  level: EndorsementLevel
  expertDid?: string  // 可选，不指定则平台匹配
  scope?: string[]
  expectedBy?: string
  message?: string
}

export interface SubmitEndorsementPayload {
  requestId: string
  conclusion: EndorsementConclusion
  summary: string
  findings?: string[]
  recommendations?: string[]
  limitations?: string[]
}

export interface RequestAdditionalInfoPayload {
  requestId: string
  message: string
  requiredItems: string[]
}
