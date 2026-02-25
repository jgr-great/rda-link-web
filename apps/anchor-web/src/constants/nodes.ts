import type {
  NodeRole,
  NodeStatus,
  DeploymentEnv,
  ApplicationStatus,
  KYBDocumentType,
  NodeEventType,
  ConsensusStatus,
  VoteType,
  VoteStatus,
  DeactivateReason,
} from '@/types/node'

// ============================================================================
// Node Role Config
// ============================================================================

export const NODE_ROLE_CONFIG: Record<NodeRole, {
  label: string
  labelEn: string
  description: string
  color: string
  bgColor: string
}> = {
  ISSUER: {
    label: '发行方',
    labelEn: 'Issuer',
    description: '资产发行机构，负责资产通证化',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
  },
  AUDITOR: {
    label: '审计方',
    labelEn: 'Auditor',
    description: '审计机构，负责资产审计验证',
    color: 'text-purple-800',
    bgColor: 'bg-purple-100',
  },
  CUSTODIAN: {
    label: '托管方',
    labelEn: 'Custodian',
    description: '托管机构，负责资产安全保管',
    color: 'text-indigo-800',
    bgColor: 'bg-indigo-100',
  },
}

// ============================================================================
// Node Status Config
// ============================================================================

export const NODE_STATUS_CONFIG: Record<NodeStatus, {
  label: string
  color: string
  bgColor: string
  description: string
}> = {
  PENDING: {
    label: '待审核',
    color: 'text-yellow-800',
    bgColor: 'bg-yellow-100',
    description: '入网申请审核中',
  },
  APPROVED: {
    label: '已通过',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
    description: '审核通过，等待配置',
  },
  CONFIGURING: {
    label: '配置中',
    color: 'text-blue-800',
    bgColor: 'bg-blue-100',
    description: '配置生成中',
  },
  OFFLINE: {
    label: '离线',
    color: 'text-gray-800',
    bgColor: 'bg-gray-100',
    description: '已配置，等待上线',
  },
  ONLINE: {
    label: '在线',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
    description: '正常运行',
  },
  SUSPENDED: {
    label: '已暂停',
    color: 'text-orange-800',
    bgColor: 'bg-orange-100',
    description: '已暂停服务',
  },
  DEACTIVATED: {
    label: '已退网',
    color: 'text-red-800',
    bgColor: 'bg-red-100',
    description: '已退网',
  },
  REJECTED: {
    label: '已拒绝',
    color: 'text-red-800',
    bgColor: 'bg-red-100',
    description: '审核拒绝',
  },
}

// ============================================================================
// Deployment Env Config
// ============================================================================

export const DEPLOYMENT_ENV_CONFIG: Record<DeploymentEnv, {
  label: string
  description: string
}> = {
  ON_PREMISE: { label: '本地部署', description: '部署在机构自有机房' },
  CLOUD: { label: '云部署', description: '部署在云服务商' },
  HYBRID: { label: '混合部署', description: '本地 + 云混合部署' },
}

// ============================================================================
// Application Status Config
// ============================================================================

export const APPLICATION_STATUS_CONFIG: Record<ApplicationStatus, {
  label: string
  color: string
  bgColor: string
}> = {
  PENDING: { label: '待审核', color: 'text-yellow-800', bgColor: 'bg-yellow-100' },
  VOTING: { label: '投票中', color: 'text-blue-800', bgColor: 'bg-blue-100' },
  APPROVED: { label: '已通过', color: 'text-green-800', bgColor: 'bg-green-100' },
  REJECTED: { label: '已拒绝', color: 'text-red-800', bgColor: 'bg-red-100' },
}

// ============================================================================
// KYB Document Config
// ============================================================================

export const KYB_DOCUMENT_CONFIG: Record<KYBDocumentType, {
  label: string
  required: boolean
}> = {
  BUSINESS_LICENSE: { label: '营业执照', required: true },
  LEGAL_OPINION: { label: '法律意见书', required: true },
  ID_CARD: { label: '法人身份证', required: true },
  QUALIFICATION: { label: '资质证书', required: false },
}

// ============================================================================
// Node Event Config
// ============================================================================

export const NODE_EVENT_CONFIG: Record<NodeEventType, {
  label: string
  icon: string
  color: string
}> = {
  APPLY: { label: '提交入网申请', icon: '📝', color: 'text-blue-600' },
  APPROVE: { label: '审核通过', icon: '✅', color: 'text-green-600' },
  REJECT: { label: '审核拒绝', icon: '❌', color: 'text-red-600' },
  CONFIG: { label: '配置下发', icon: '⚙️', color: 'text-gray-600' },
  ONLINE: { label: '节点上线', icon: '🟢', color: 'text-green-600' },
  OFFLINE: { label: '节点离线', icon: '🔴', color: 'text-gray-600' },
  SUSPEND: { label: '暂停服务', icon: '⏸️', color: 'text-orange-600' },
  RESUME: { label: '恢复服务', icon: '▶️', color: 'text-green-600' },
  DEACTIVATE: { label: '强制退网', icon: '🚫', color: 'text-red-600' },
}

// ============================================================================
// Consensus Status Config
// ============================================================================

export const CONSENSUS_STATUS_CONFIG: Record<ConsensusStatus, {
  label: string
  description: string
  color: string
  bgColor: string
}> = {
  NORMAL: {
    label: '正常',
    description: '≥67% 成员在线',
    color: 'text-green-800',
    bgColor: 'bg-green-100',
  },
  DEGRADED: {
    label: '降级',
    description: '50%-67% 成员在线',
    color: 'text-yellow-800',
    bgColor: 'bg-yellow-100',
  },
  CRITICAL: {
    label: '异常',
    description: '<50% 成员在线',
    color: 'text-red-800',
    bgColor: 'bg-red-100',
  },
}

// ============================================================================
// Vote Type Config
// ============================================================================

export const VOTE_TYPE_CONFIG: Record<VoteType, {
  label: string
  icon: string
  description: string
}> = {
  NODE_ONBOARD: { label: '节点入网', icon: '🗳️', description: '新节点加入联盟' },
  NODE_OFFBOARD: { label: '节点退网', icon: '🚪', description: '节点退出联盟' },
  POLICY_CHANGE: { label: '策略变更', icon: '📋', description: '修改系统策略' },
  MEMBER_CHANGE: { label: '成员变更', icon: '👥', description: '联盟成员权限变更' },
}

// ============================================================================
// Vote Status Config
// ============================================================================

export const VOTE_STATUS_CONFIG: Record<VoteStatus, {
  label: string
  color: string
  bgColor: string
}> = {
  VOTING: { label: '投票中', color: 'text-blue-800', bgColor: 'bg-blue-100' },
  APPROVED: { label: '已通过', color: 'text-green-800', bgColor: 'bg-green-100' },
  REJECTED: { label: '已拒绝', color: 'text-red-800', bgColor: 'bg-red-100' },
  EXPIRED: { label: '已过期', color: 'text-gray-800', bgColor: 'bg-gray-100' },
}

// ============================================================================
// Deactivate Reason Config
// ============================================================================

export const DEACTIVATE_REASON_CONFIG: Record<DeactivateReason, {
  label: string
  description: string
}> = {
  VIOLATION: { label: '违规', description: '违反平台规则' },
  FRAUD: { label: '欺诈', description: '涉嫌欺诈行为' },
  INACTIVE: { label: '长期离线', description: '长时间无法连接' },
  KYB_EXPIRED: { label: 'KYB 过期', description: 'KYB 材料已过期' },
}

// ============================================================================
// Helper Functions
// ============================================================================

export function getNodeRoleConfig(role: NodeRole) {
  return NODE_ROLE_CONFIG[role]
}

export function getNodeStatusConfig(status: NodeStatus) {
  return NODE_STATUS_CONFIG[status]
}

export function getApplicationStatusConfig(status: ApplicationStatus) {
  return APPLICATION_STATUS_CONFIG[status]
}

export function getConsensusStatusConfig(status: ConsensusStatus) {
  return CONSENSUS_STATUS_CONFIG[status]
}

export function getVoteTypeConfig(type: VoteType) {
  return VOTE_TYPE_CONFIG[type]
}

export function getVoteStatusConfig(status: VoteStatus) {
  return VOTE_STATUS_CONFIG[status]
}
