// ============================================================================
// Node Management Types
// ============================================================================

// ----------------------------------------------------------------------------
// Organization Node Types
// ----------------------------------------------------------------------------

/**
 * 机构节点角色
 */
export type NodeRole = 'ISSUER' | 'AUDITOR' | 'CUSTODIAN'

/**
 * 节点状态
 */
export type NodeStatus =
  | 'PENDING'       // 入网申请审核中
  | 'APPROVED'      // 审核通过，等待配置
  | 'CONFIGURING'   // 配置生成中
  | 'OFFLINE'       // 已配置，等待上线
  | 'ONLINE'        // 正常运行
  | 'SUSPENDED'     // 已暂停服务
  | 'DEACTIVATED'   // 已退网
  | 'REJECTED'      // 审核拒绝

/**
 * 部署环境
 */
export type DeploymentEnv = 'ON_PREMISE' | 'CLOUD' | 'HYBRID'

/**
 * 节点联系人
 */
export interface NodeContact {
  name: string
  title: string
  email: string
  phone: string
}

/**
 * 技术配置
 */
export interface NodeTechnical {
  publicKey: JsonWebKey
  deploymentEnv: DeploymentEnv
  sidecarVersion?: string
  auditAgentVersion?: string
}

/**
 * 节点运行指标
 */
export interface NodeMetrics {
  vpnStatus: 'CONNECTED' | 'DISCONNECTED'
  sidecarStatus: 'HEALTHY' | 'UNHEALTHY'
  vaultStatus: 'HEALTHY' | 'UNHEALTHY'
  cpuUsage: number
  memoryUsage: number
  diskUsage: number
  activeConnections: number
}

/**
 * 机构节点
 */
export interface OrganizationNode {
  did: string
  name: string
  nameEn?: string
  role: NodeRole
  status: NodeStatus
  subdomain: string
  vpnIp: string
  registrationNumber: string
  jurisdiction: string
  address: string
  contact: NodeContact
  technical: NodeTechnical
  metrics?: NodeMetrics
  createdAt: string
  approvedAt?: string
  lastHeartbeat?: string
}

// ----------------------------------------------------------------------------
// Node Application Types
// ----------------------------------------------------------------------------

/**
 * 申请状态
 */
export type ApplicationStatus = 'PENDING' | 'VOTING' | 'APPROVED' | 'REJECTED'

/**
 * KYB 文档类型
 */
export type KYBDocumentType = 'BUSINESS_LICENSE' | 'LEGAL_OPINION' | 'ID_CARD' | 'QUALIFICATION'

/**
 * KYB 文档
 */
export interface KYBDocument {
  type: KYBDocumentType
  fileHash: string
  fileName: string
  uploadedAt: string
  url?: string
}

/**
 * 投票记录
 */
export interface VoteRecord {
  voter: string
  voterName: string
  approve: boolean
  comment?: string
  votedAt: string
}

/**
 * 入网申请
 */
export interface NodeApplication {
  id: string
  applicant: {
    legalName: string
    legalNameEn?: string
    registrationNumber: string
    jurisdiction: string
    address: string
  }
  contact: NodeContact
  technical: {
    publicKey: JsonWebKey
    preferredAlias: string
    expectedRole: NodeRole
    deploymentEnv: DeploymentEnv
  }
  kybDocuments: KYBDocument[]
  votes: VoteRecord[]
  status: ApplicationStatus
  submittedAt: string
  decidedAt?: string
  rejectionReason?: string
}

// ----------------------------------------------------------------------------
// Node Event Types
// ----------------------------------------------------------------------------

/**
 * 节点事件类型
 */
export type NodeEventType =
  | 'APPLY'
  | 'APPROVE'
  | 'REJECT'
  | 'CONFIG'
  | 'ONLINE'
  | 'OFFLINE'
  | 'SUSPEND'
  | 'RESUME'
  | 'DEACTIVATE'

/**
 * 节点事件日志
 */
export interface NodeEvent {
  id: string
  nodeDid: string
  type: NodeEventType
  description: string
  operator?: string
  operatorName?: string
  createdAt: string
  metadata?: Record<string, unknown>
}

// ----------------------------------------------------------------------------
// Federation Types
// ----------------------------------------------------------------------------

/**
 * 联盟成员状态
 */
export type FederationMemberStatus = 'ONLINE' | 'OFFLINE'

/**
 * 同步状态
 */
export type SyncStatus = 'SYNCED' | 'SYNCING' | 'BEHIND'

/**
 * 共识状态
 */
export type ConsensusStatus = 'NORMAL' | 'DEGRADED' | 'CRITICAL'

/**
 * 联盟成员（PoA 验证节点）
 */
export interface FederationMember {
  did: string
  name: string
  address: string
  publicKey: JsonWebKey
  endpoint: string
  location: string
  operator: string
  status: FederationMemberStatus
  syncStatus: SyncStatus
  currentBlock: number
  totalBlocks: number
  lastBlockTime?: string
  uptime: number
  availability: number
  votingPower: number
  joinedAt: string
}

/**
 * 联盟整体状态
 */
export interface FederationStatus {
  totalMembers: number
  onlineMembers: number
  consensusStatus: ConsensusStatus
  latestBlock: number
  latestBlockTime: string
  pendingVotes: number
}

/**
 * 出块记录
 */
export interface BlockRecord {
  blockNumber: number
  timestamp: string
  transactions: number
  gasUsed: number
}

// ----------------------------------------------------------------------------
// Governance Vote Types
// ----------------------------------------------------------------------------

/**
 * 投票类型
 */
export type VoteType = 'NODE_ONBOARD' | 'NODE_OFFBOARD' | 'POLICY_CHANGE' | 'MEMBER_CHANGE'

/**
 * 投票状态
 */
export type VoteStatus = 'VOTING' | 'APPROVED' | 'REJECTED' | 'EXPIRED'

/**
 * 治理投票
 */
export interface GovernanceVote {
  id: string
  type: VoteType
  title: string
  description: string
  proposer: string
  proposerName: string
  votes: VoteRecord[]
  requiredApprovals: number
  currentApprovals: number
  status: VoteStatus
  createdAt: string
  expiresAt: string
  relatedApplicationId?: string
}

// ----------------------------------------------------------------------------
// API Request/Response Types
// ----------------------------------------------------------------------------

/**
 * 节点列表请求
 */
export interface NodeListRequest {
  status?: NodeStatus[]
  role?: NodeRole[]
  search?: string
  page?: number
  pageSize?: number
  sortBy?: 'name' | 'approvedAt' | 'lastHeartbeat'
  sortOrder?: 'asc' | 'desc'
}

/**
 * 节点统计
 */
export interface NodeStats {
  total: number
  online: number
  offline: number
  pending: number
  suspended: number
  deactivated: number
}

/**
 * 暂停节点请求
 */
export interface SuspendNodeRequest {
  reason: string
  signature: string
  signedAt?: number
}

/**
 * 恢复节点请求
 */
export interface ResumeNodeRequest {
  signature: string
  signedAt?: number
}

/**
 * 退网原因
 */
export type DeactivateReason = 'VIOLATION' | 'FRAUD' | 'INACTIVE' | 'KYB_EXPIRED'

/**
 * 退网请求
 */
export interface DeactivateNodeRequest {
  reason: DeactivateReason
  details: string
  signature: string
  signedAt?: number
}

/**
 * 通过申请请求
 */
export interface ApproveApplicationRequest {
  comment?: string
  signature: string
  signedAt?: number
}

/**
 * 拒绝申请请求
 */
export interface RejectApplicationRequest {
  reason: string
  signature: string
  signedAt?: number
}

/**
 * 投票请求
 */
export interface CastVoteRequest {
  approve: boolean
  comment?: string
  signature: string
  signedAt?: number
}

/**
 * 提交入网申请请求
 */
export interface SubmitApplicationRequest {
  applicant: {
    legalName: string
    legalNameEn?: string
    registrationNumber: string
    jurisdiction: string
    address: string
  }
  contact: NodeContact
  technical: {
    preferredAlias: string
    expectedRole: NodeRole
    deploymentEnv: DeploymentEnv
    publicKey: JsonWebKey
  }
  documents: {
    type: KYBDocumentType
    fileHash: string
    fileName: string
  }[]
  signature: string
  signedAt: number
}
