# 节点管理 - 类型定义

**文件路径**: `src/types/node.ts`

---

## 1. 机构节点类型

### 1.1 OrganizationNode

```typescript
/**
 * 机构节点（Data Sovereign）
 */
export interface OrganizationNode {
  /** 节点 DID */
  did: string;
  /** 机构法定名称 */
  name: string;
  /** 英文名称 */
  nameEn?: string;
  /** 节点角色 */
  role: NodeRole;
  /** 当前状态 */
  status: NodeStatus;
  /** 分配的子域名 */
  subdomain: string;
  /** VPN IP 地址 */
  vpnIp: string;
  /** 统一社会信用代码 */
  registrationNumber: string;
  /** 注册管辖区 */
  jurisdiction: string;
  /** 详细地址 */
  address: string;
  /** 联系人信息 */
  contact: NodeContact;
  /** 技术配置 */
  technical: NodeTechnical;
  /** 运行指标（仅 ONLINE 状态） */
  metrics?: NodeMetrics;
  /** 申请时间 */
  createdAt: string;
  /** 审核通过时间 */
  approvedAt?: string;
  /** 最后心跳时间 */
  lastHeartbeat?: string;
}
```

### 1.2 NodeRole

```typescript
/**
 * 节点角色
 */
export type NodeRole = "ISSUER" | "AUDITOR" | "CUSTODIAN";

/**
 * 角色配置
 */
export const NODE_ROLE_CONFIG: Record<
  NodeRole,
  {
    label: string;
    labelEn: string;
    description: string;
    color: string;
  }
> = {
  ISSUER: {
    label: "发行方",
    labelEn: "Issuer",
    description: "资产发行机构，负责资产通证化",
    color: "bg-blue-100 text-blue-800",
  },
  AUDITOR: {
    label: "审计方",
    labelEn: "Auditor",
    description: "审计机构，负责资产审计验证",
    color: "bg-purple-100 text-purple-800",
  },
  CUSTODIAN: {
    label: "托管方",
    labelEn: "Custodian",
    description: "托管机构，负责资产安全保管",
    color: "bg-indigo-100 text-indigo-800",
  },
};
```

### 1.3 NodeStatus

```typescript
/**
 * 节点状态
 */
export type NodeStatus =
  | "PENDING" // 入网申请审核中
  | "APPROVED" // 审核通过，等待配置
  | "CONFIGURING" // 配置生成中
  | "OFFLINE" // 已配置，等待上线
  | "ONLINE" // 正常运行
  | "SUSPENDED" // 已暂停服务
  | "DEACTIVATED" // 已退网
  | "REJECTED"; // 审核拒绝

/**
 * 状态配置
 */
export const NODE_STATUS_CONFIG: Record<
  NodeStatus,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  PENDING: {
    label: "待审核",
    color: "text-yellow-800",
    bgColor: "bg-yellow-100",
  },
  APPROVED: {
    label: "已通过",
    color: "text-green-800",
    bgColor: "bg-green-100",
  },
  CONFIGURING: {
    label: "配置中",
    color: "text-blue-800",
    bgColor: "bg-blue-100",
  },
  OFFLINE: { label: "离线", color: "text-gray-800", bgColor: "bg-gray-100" },
  ONLINE: { label: "在线", color: "text-green-800", bgColor: "bg-green-100" },
  SUSPENDED: {
    label: "已暂停",
    color: "text-orange-800",
    bgColor: "bg-orange-100",
  },
  DEACTIVATED: {
    label: "已退网",
    color: "text-red-800",
    bgColor: "bg-red-100",
  },
  REJECTED: { label: "已拒绝", color: "text-red-800", bgColor: "bg-red-100" },
};
```

### 1.4 NodeContact

```typescript
/**
 * 节点联系人
 */
export interface NodeContact {
  /** 联系人姓名 */
  name: string;
  /** 职位 */
  title: string;
  /** 邮箱 */
  email: string;
  /** 电话 */
  phone: string;
}
```

### 1.5 NodeTechnical

```typescript
/**
 * 技术配置
 */
export interface NodeTechnical {
  /** 公钥 (JWK 格式) */
  publicKey: JsonWebKey;
  /** 部署环境 */
  deploymentEnv: DeploymentEnv;
  /** Sidecar 版本 */
  sidecarVersion?: string;
  /** Audit Agent 版本 */
  auditAgentVersion?: string;
}

export type DeploymentEnv = "ON_PREMISE" | "CLOUD" | "HYBRID";

export const DEPLOYMENT_ENV_CONFIG: Record<
  DeploymentEnv,
  {
    label: string;
    description: string;
  }
> = {
  ON_PREMISE: { label: "本地部署", description: "部署在机构自有机房" },
  CLOUD: { label: "云部署", description: "部署在云服务商" },
  HYBRID: { label: "混合部署", description: "本地 + 云混合部署" },
};
```

### 1.6 NodeMetrics

```typescript
/**
 * 节点运行指标
 */
export interface NodeMetrics {
  /** VPN 连接状态 */
  vpnStatus: "CONNECTED" | "DISCONNECTED";
  /** Sidecar 健康状态 */
  sidecarStatus: "HEALTHY" | "UNHEALTHY";
  /** Vault 健康状态 */
  vaultStatus: "HEALTHY" | "UNHEALTHY";
  /** CPU 使用率 (%) */
  cpuUsage: number;
  /** 内存使用率 (%) */
  memoryUsage: number;
  /** 磁盘使用率 (%) */
  diskUsage: number;
  /** 活跃连接数 */
  activeConnections: number;
}
```

---

## 2. 入网申请类型

### 2.1 NodeApplication

```typescript
/**
 * 入网申请
 */
export interface NodeApplication {
  /** 申请 ID */
  id: string;
  /** 申请机构信息 */
  applicant: {
    /** 法定名称 */
    legalName: string;
    /** 英文名称 */
    legalNameEn?: string;
    /** 统一社会信用代码 */
    registrationNumber: string;
    /** 注册管辖区 */
    jurisdiction: string;
    /** 详细地址 */
    address: string;
  };
  /** 联系人 */
  contact: NodeContact;
  /** 技术信息 */
  technical: {
    /** 公钥 */
    publicKey: JsonWebKey;
    /** 期望的别名 */
    preferredAlias: string;
    /** 申请角色 */
    expectedRole: NodeRole;
    /** 部署环境 */
    deploymentEnv: DeploymentEnv;
  };
  /** KYB 材料 */
  kybDocuments: KYBDocument[];
  /** 投票记录 */
  votes: VoteRecord[];
  /** 申请状态 */
  status: ApplicationStatus;
  /** 提交时间 */
  submittedAt: string;
  /** 决议时间 */
  decidedAt?: string;
  /** 拒绝原因 */
  rejectionReason?: string;
}
```

### 2.2 ApplicationStatus

```typescript
export type ApplicationStatus = "PENDING" | "VOTING" | "APPROVED" | "REJECTED";

export const APPLICATION_STATUS_CONFIG: Record<
  ApplicationStatus,
  {
    label: string;
    color: string;
    bgColor: string;
  }
> = {
  PENDING: {
    label: "待审核",
    color: "text-yellow-800",
    bgColor: "bg-yellow-100",
  },
  VOTING: { label: "投票中", color: "text-blue-800", bgColor: "bg-blue-100" },
  APPROVED: {
    label: "已通过",
    color: "text-green-800",
    bgColor: "bg-green-100",
  },
  REJECTED: { label: "已拒绝", color: "text-red-800", bgColor: "bg-red-100" },
};
```

### 2.3 KYBDocument

```typescript
/**
 * KYB 材料
 */
export interface KYBDocument {
  /** 材料类型 */
  type: KYBDocumentType;
  /** 文件哈希 */
  fileHash: string;
  /** 文件名 */
  fileName: string;
  /** 上传时间 */
  uploadedAt: string;
  /** 文件 URL（用于预览） */
  url?: string;
}

export type KYBDocumentType =
  | "BUSINESS_LICENSE"
  | "LEGAL_OPINION"
  | "ID_CARD"
  | "QUALIFICATION";

export const KYB_DOCUMENT_CONFIG: Record<
  KYBDocumentType,
  {
    label: string;
    required: boolean;
  }
> = {
  BUSINESS_LICENSE: { label: "营业执照", required: true },
  LEGAL_OPINION: { label: "法律意见书", required: true },
  ID_CARD: { label: "法人身份证", required: true },
  QUALIFICATION: { label: "资质证书", required: false },
};
```

---

## 3. 节点事件类型

### 3.1 NodeEvent

```typescript
/**
 * 节点事件日志
 */
export interface NodeEvent {
  /** 事件 ID */
  id: string;
  /** 节点 DID */
  nodeDid: string;
  /** 事件类型 */
  type: NodeEventType;
  /** 事件描述 */
  description: string;
  /** 操作人 DID */
  operator?: string;
  /** 操作人名称 */
  operatorName?: string;
  /** 事件时间 */
  createdAt: string;
  /** 附加数据 */
  metadata?: Record<string, unknown>;
}

export type NodeEventType =
  | "APPLY" // 提交申请
  | "APPROVE" // 审核通过
  | "REJECT" // 审核拒绝
  | "CONFIG" // 配置下发
  | "ONLINE" // 上线
  | "OFFLINE" // 离线
  | "SUSPEND" // 暂停
  | "RESUME" // 恢复
  | "DEACTIVATE"; // 退网

export const NODE_EVENT_CONFIG: Record<
  NodeEventType,
  {
    label: string;
    icon: string;
    color: string;
  }
> = {
  APPLY: { label: "提交入网申请", icon: "📝", color: "text-blue-600" },
  APPROVE: { label: "审核通过", icon: "✅", color: "text-green-600" },
  REJECT: { label: "审核拒绝", icon: "❌", color: "text-red-600" },
  CONFIG: { label: "配置下发", icon: "⚙️", color: "text-gray-600" },
  ONLINE: { label: "节点上线", icon: "🟢", color: "text-green-600" },
  OFFLINE: { label: "节点离线", icon: "🔴", color: "text-gray-600" },
  SUSPEND: { label: "暂停服务", icon: "⏸️", color: "text-orange-600" },
  RESUME: { label: "恢复服务", icon: "▶️", color: "text-green-600" },
  DEACTIVATE: { label: "强制退网", icon: "🚫", color: "text-red-600" },
};
```

---

## 4. 联盟类型

### 4.1 FederationMember

```typescript
/**
 * 联盟成员（PoA 验证节点）
 */
export interface FederationMember {
  /** 节点 DID */
  did: string;
  /** 节点名称 */
  name: string;
  /** 钱包地址 */
  address: string;
  /** 公钥 */
  publicKey: JsonWebKey;
  /** RPC 端点 */
  endpoint: string;
  /** 地理位置 */
  location: string;
  /** 运营方 */
  operator: string;
  /** 在线状态 */
  status: FederationMemberStatus;
  /** 同步状态 */
  syncStatus: SyncStatus;
  /** 当前区块高度 */
  currentBlock: number;
  /** 累计出块数 */
  totalBlocks: number;
  /** 最后出块时间 */
  lastBlockTime?: string;
  /** 在线时长（秒） */
  uptime: number;
  /** 30 天可用性（%） */
  availability: number;
  /** 投票权重（%） */
  votingPower: number;
  /** 加入时间 */
  joinedAt: string;
}

export type FederationMemberStatus = "ONLINE" | "OFFLINE";
export type SyncStatus = "SYNCED" | "SYNCING" | "BEHIND";
```

### 4.2 FederationStatus

```typescript
/**
 * 联盟整体状态
 */
export interface FederationStatus {
  /** 成员总数 */
  totalMembers: number;
  /** 在线成员数 */
  onlineMembers: number;
  /** 共识状态 */
  consensusStatus: ConsensusStatus;
  /** 最新区块高度 */
  latestBlock: number;
  /** 最新区块时间 */
  latestBlockTime: string;
  /** 待处理投票数 */
  pendingVotes: number;
}

export type ConsensusStatus = "NORMAL" | "DEGRADED" | "CRITICAL";

export const CONSENSUS_STATUS_CONFIG: Record<
  ConsensusStatus,
  {
    label: string;
    description: string;
    color: string;
    bgColor: string;
  }
> = {
  NORMAL: {
    label: "正常",
    description: "≥67% 成员在线",
    color: "text-green-800",
    bgColor: "bg-green-100",
  },
  DEGRADED: {
    label: "降级",
    description: "50%-67% 成员在线",
    color: "text-yellow-800",
    bgColor: "bg-yellow-100",
  },
  CRITICAL: {
    label: "异常",
    description: "<50% 成员在线",
    color: "text-red-800",
    bgColor: "bg-red-100",
  },
};
```

---

## 5. 治理投票类型

### 5.1 GovernanceVote

```typescript
/**
 * 治理投票
 */
export interface GovernanceVote {
  /** 投票 ID */
  id: string;
  /** 投票类型 */
  type: VoteType;
  /** 投票标题 */
  title: string;
  /** 详细描述 */
  description: string;
  /** 发起人 DID */
  proposer: string;
  /** 发起人名称 */
  proposerName: string;
  /** 投票记录 */
  votes: VoteRecord[];
  /** 所需通过票数 */
  requiredApprovals: number;
  /** 当前通过票数 */
  currentApprovals: number;
  /** 投票状态 */
  status: VoteStatus;
  /** 创建时间 */
  createdAt: string;
  /** 过期时间 */
  expiresAt: string;
}

export type VoteType =
  | "NODE_ONBOARD"
  | "NODE_OFFBOARD"
  | "POLICY_CHANGE"
  | "MEMBER_CHANGE";
export type VoteStatus = "VOTING" | "APPROVED" | "REJECTED" | "EXPIRED";

export interface VoteRecord {
  /** 投票人 DID */
  voter: string;
  /** 投票人名称 */
  voterName: string;
  /** 是否赞成 */
  approve: boolean;
  /** 投票意见 */
  comment?: string;
  /** 投票时间 */
  votedAt: string;
}
```

---

## 6. API 请求/响应类型

### 6.1 通用分页

```typescript
export interface PaginatedRequest {
  page?: number;
  pageSize?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

### 6.2 节点操作请求

```typescript
/** 暂停请求 */
export interface SuspendNodeRequest {
  reason: string;
  signature: string;
  signedAt: number;
}

/** 恢复请求 */
export interface ResumeNodeRequest {
  signature: string;
  signedAt: number;
}

/** 退网请求 */
export interface DeactivateNodeRequest {
  reason: DeactivateReason;
  details: string;
  signature: string;
  signedAt: number;
}

export type DeactivateReason =
  | "VIOLATION"
  | "FRAUD"
  | "INACTIVE"
  | "KYB_EXPIRED";

export const DEACTIVATE_REASON_CONFIG: Record<
  DeactivateReason,
  {
    label: string;
    description: string;
  }
> = {
  VIOLATION: { label: "违规", description: "违反平台规则" },
  FRAUD: { label: "欺诈", description: "涉嫌欺诈行为" },
  INACTIVE: { label: "长期离线", description: "长时间无法连接" },
  KYB_EXPIRED: { label: "KYB 过期", description: "KYB 材料已过期" },
};
```

### 6.3 申请审核请求

```typescript
/** 通过申请 */
export interface ApproveApplicationRequest {
  comment?: string;
  signature: string;
  signedAt: number;
}

/** 拒绝申请 */
export interface RejectApplicationRequest {
  reason: string;
  signature: string;
  signedAt: number;
}
```

### 6.4 投票请求

```typescript
/** 投票请求 */
export interface CastVoteRequest {
  approve: boolean;
  comment?: string;
  signature: string;
  signedAt: number;
}
```
