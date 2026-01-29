# 节点管理需求文档

**版本**: 1.1.0  
**角色**: Trust Anchor (平台管理员)  
**最后更新**: 2026-01-28

---

## 1. 功能概述

节点管理包含两部分：

1. **联盟管理** - 管理 Trust Anchor 联盟成员（PoA 验证节点），监控联盟健康状态
2. **机构节点管理** - 管理 Data Sovereign (轻节点/机构节点) 的全生命周期

---

## 2. 联盟管理

Trust Anchor 由多个验证节点组成 PoA 联盟，共同参与治理决策。

### 2.1 联盟概览

**页面路径**: `/federation`

#### 2.1.1 联盟状态卡片

| 指标 | 说明 |
|------|------|
| 联盟成员总数 | 当前验证节点数量 |
| 在线成员 | 当前在线的验证节点数 |
| 共识状态 | 正常 / 降级 / 异常 |
| 最新区块 | 区块高度 + 时间 |
| 待处理投票 | 待投票的提案数 |

#### 2.1.2 成员列表

| 字段 | 说明 | 示例 |
|------|------|------|
| 节点名称 | 验证节点名称 | 主节点-华东 |
| DID | 节点标识 | did:natp:main:east-1 |
| 地址 | 钱包地址 | 0x1234...abcd |
| 状态 | 在线状态 | 🟢 在线 / 🔴 离线 |
| 区块高度 | 同步的区块高度 | 12345678 |
| 最后出块 | 最近一次出块时间 | 5分钟前 |
| 投票权重 | 投票权重比例 | 25% |
| 加入时间 | 加入联盟时间 | 2025-01-01 |

#### 2.1.3 联盟健康规则

| 状态 | 条件 | 颜色 |
|------|------|------|
| 正常 | ≥ 67% 成员在线 | 绿色 |
| 降级 | 50%-67% 成员在线 | 黄色 |
| 异常 | < 50% 成员在线 | 红色 |

### 2.2 成员详情

**页面路径**: `/federation/:did`

#### 2.2.1 基本信息

| 字段 | 说明 |
|------|------|
| 节点名称 | 验证节点名称 |
| DID | 完整 DID |
| 钱包地址 | 以太坊地址 |
| 公钥 | 验证公钥 |
| 端点地址 | RPC 端点 |
| 地理位置 | 机房位置 |
| 运营方 | 运营机构名称 |

#### 2.2.2 运行状态

| 指标 | 说明 |
|------|------|
| 在线状态 | 在线 / 离线 |
| 同步状态 | 已同步 / 同步中 / 落后 |
| 当前区块 | 本节点区块高度 |
| 出块数量 | 累计出块数 |
| 最后出块 | 最近出块时间 |
| 在线时长 | 本次连续在线时长 |
| 可用性 | 过去 30 天在线率 |

#### 2.2.3 出块历史

| 时间 | 区块高度 | 交易数 | Gas Used |
|------|----------|--------|----------|
| 10:30:00 | 12345678 | 15 | 2,500,000 |
| 10:25:00 | 12345670 | 8 | 1,200,000 |

#### 2.2.4 投票记录

| 提案 | 投票 | 时间 |
|------|------|------|
| 节点入网申请 #123 | 赞成 | 2025-01-15 |
| 策略变更 #45 | 反对 | 2025-01-14 |

### 2.3 联盟治理

#### 2.3.1 待处理投票

**页面路径**: `/federation/votes`

| 字段 | 说明 |
|------|------|
| 提案编号 | vote-uuid-001 |
| 提案类型 | 节点入网 / 节点退网 / 策略变更 / 成员变更 |
| 提案内容 | 简要描述 |
| 发起人 | 发起节点 |
| 当前票数 | 2/3 (赞成/所需) |
| 截止时间 | 剩余时间 |
| 状态 | 投票中 / 已通过 / 已拒绝 / 已过期 |

#### 2.3.2 我的投票操作

- 查看提案详情
- 投赞成票（填写意见）
- 投反对票（必填原因）

### 2.4 Mock 数据结构

```typescript
interface FederationMember {
  did: string
  name: string
  address: string  // 钱包地址
  publicKey: JsonWebKey
  endpoint: string
  location: string
  operator: string
  status: 'ONLINE' | 'OFFLINE'
  syncStatus: 'SYNCED' | 'SYNCING' | 'BEHIND'
  currentBlock: number
  totalBlocks: number
  lastBlockTime?: string
  uptime: number  // 秒
  availability: number  // 百分比
  votingPower: number  // 百分比
  joinedAt: string
}

interface FederationStatus {
  totalMembers: number
  onlineMembers: number
  consensusStatus: 'NORMAL' | 'DEGRADED' | 'CRITICAL'
  latestBlock: number
  latestBlockTime: string
  pendingVotes: number
}

interface GovernanceVote {
  id: string
  type: 'NODE_ONBOARD' | 'NODE_OFFBOARD' | 'POLICY_CHANGE' | 'MEMBER_CHANGE'
  title: string
  description: string
  proposer: string
  proposerName: string
  votes: Array<{
    voter: string
    voterName: string
    approve: boolean
    comment?: string
    votedAt: string
  }>
  requiredApprovals: number
  currentApprovals: number
  status: 'VOTING' | 'APPROVED' | 'REJECTED' | 'EXPIRED'
  createdAt: string
  expiresAt: string
}
```

---

## 3. 机构节点管理

---

## 4. 机构节点生命周期

```
[申请] → [审核] → [配置] → [运行] → [退网]
  │         │         │         │         │
PENDING  APPROVED  CONFIGURING  ONLINE   DEACTIVATED
            ↓                    ↓
         REJECTED             OFFLINE
                               ↓
                            SUSPENDED
```

### 2.1 节点状态定义

| 状态 | 说明 | 允许操作 |
|------|------|----------|
| `PENDING` | 入网申请审核中 | 查看详情、审核通过/拒绝 |
| `APPROVED` | 审核通过，等待配置 | 查看详情、生成配置 |
| `CONFIGURING` | 配置生成中 | 查看详情、下载配置包 |
| `OFFLINE` | 已配置，等待上线 | 查看详情 |
| `ONLINE` | 正常运行 | 查看详情、暂停、强制退网 |
| `SUSPENDED` | 已暂停服务 | 查看详情、恢复、强制退网 |
| `DEACTIVATED` | 已退网 | 查看详情（只读） |
| `REJECTED` | 审核拒绝 | 查看详情（只读） |

---

## 5. 机构节点功能模块

### 5.1 节点列表

**页面路径**: `/nodes`

#### 3.1.1 列表展示

| 字段 | 说明 | 示例 |
|------|------|------|
| 节点名称 | 机构法定名称 | 上海律盟律师事务所 |
| DID | 节点唯一标识 | did:natp:node:law-alliance-sh |
| 角色 | 节点类型 | ISSUER / AUDITOR / CUSTODIAN |
| 状态 | 当前状态 | 在线 / 离线 / 暂停 |
| 子域名 | 分配的域名 | law-alliance-sh.rwa.com |
| 入网时间 | 审核通过时间 | 2025-01-15 10:00 |
| 最后心跳 | 最近一次心跳时间 | 30秒前 |

#### 3.1.2 筛选条件

| 筛选项 | 类型 | 选项 |
|--------|------|------|
| 状态 | 多选 | 全部 / 在线 / 离线 / 待审核 / 已暂停 / 已退网 |
| 角色 | 多选 | ISSUER / AUDITOR / CUSTODIAN |
| 搜索 | 文本 | 按名称、DID 搜索 |

#### 3.1.3 排序

- 入网时间（默认，降序）
- 最后心跳时间
- 节点名称

#### 3.1.4 分页

- 每页 20 条
- 支持页码跳转

---

### 5.2 节点详情

**页面路径**: `/nodes/:did`

#### 3.2.1 基本信息卡片

| 字段 | 说明 |
|------|------|
| 节点名称 | 机构法定名称 |
| 英文名称 | 英文名（可选） |
| DID | 完整 DID 标识 |
| 角色 | ISSUER / AUDITOR / CUSTODIAN |
| 状态 | 当前状态（带状态颜色标记） |
| 工商注册号 | 统一社会信用代码 |
| 注册地 | 管辖区域 |
| 地址 | 详细地址 |

#### 3.2.2 联系人信息

| 字段 | 说明 |
|------|------|
| 联系人 | 姓名 |
| 职位 | IT Director 等 |
| 邮箱 | 联系邮箱 |
| 电话 | 联系电话 |

#### 3.2.3 技术配置

| 字段 | 说明 |
|------|------|
| 公钥 | JWK 格式（可展开查看） |
| 子域名 | assets.xxx.rwa.com |
| VPN IP | 10.0.15.100 |
| 部署环境 | ON_PREMISE / CLOUD / HYBRID |
| Sidecar 版本 | 1.2.0 |
| Audit Agent 版本 | 1.1.0 |

#### 3.2.4 运行状态

| 指标 | 说明 |
|------|------|
| VPN 状态 | CONNECTED / DISCONNECTED |
| Sidecar 状态 | HEALTHY / UNHEALTHY |
| Vault 状态 | HEALTHY / UNHEALTHY |
| CPU 使用率 | 15.2% |
| 内存使用率 | 45.8% |
| 磁盘使用率 | 32.1% |
| 活跃连接数 | 12 |
| 最后心跳 | 2025-01-15 10:30:00 |

#### 3.2.5 时间线/事件日志

| 时间 | 事件 | 操作人 |
|------|------|--------|
| 2025-01-15 10:00 | 提交入网申请 | 系统 |
| 2025-01-16 14:00 | 审核通过 | admin@rwa.com |
| 2025-01-16 14:05 | 配置下发 | 系统 |
| 2025-01-17 09:00 | 首次上线 | 系统 |

#### 3.2.6 KYB 材料

| 材料类型 | 状态 | 操作 |
|----------|------|------|
| 营业执照 | 已验证 | 查看 |
| 法律意见书 | 已验证 | 查看 |
| 法人身份证 | 已验证 | 查看 |

---

### 5.3 入网申请审核

**页面路径**: `/nodes/applications`

#### 3.3.1 待审核列表

| 字段 | 说明 |
|------|------|
| 申请编号 | app-uuid-001 |
| 机构名称 | 申请机构名称 |
| 申请角色 | ISSUER / AUDITOR / CUSTODIAN |
| 提交时间 | 申请提交时间 |
| 审核状态 | 待审核 / 投票中 / 已通过 / 已拒绝 |
| 投票进度 | 2/3 (已通过/所需票数) |

#### 3.3.2 申请详情页

**内容**:
- 申请基本信息（同节点详情的基本信息）
- KYB 材料预览（支持在线查看 PDF/图片）
- 投票状态（当前票数、各委员投票情况）
- 审核意见区

**操作**:
- 通过：填写审核意见 → 确认通过
- 拒绝：填写拒绝原因 → 确认拒绝
- 需补充材料：填写需补充内容 → 发送通知

#### 3.3.3 投票规则展示

| 规则 | 值 |
|------|-----|
| 最小投票数 | 3 |
| 通过阈值 | 67% |
| 投票时限 | 7 天 |

---

### 5.4 节点操作

#### 3.4.1 暂停节点

**触发**: 节点详情页 → 暂停按钮

**流程**:
1. 点击暂停
2. 填写暂停原因（必填）
3. 确认暂停
4. 节点状态变为 SUSPENDED
5. 发送通知给节点联系人

**影响**:
- 节点无法接收新请求
- 已签发的 Ticket 仍可验证
- VPN 连接保持

#### 3.4.2 恢复节点

**触发**: 节点详情页（SUSPENDED 状态）→ 恢复按钮

**流程**:
1. 点击恢复
2. 确认恢复
3. 节点状态变为 ONLINE（如有心跳）或 OFFLINE
4. 发送通知给节点联系人

#### 3.4.3 强制退网

**触发**: 节点详情页 → 更多 → 强制退网

**流程**:
1. 点击强制退网
2. 选择退网原因：违规 / 欺诈 / 长期离线 / KYB过期
3. 填写详细说明
4. 二次确认（需输入节点名称确认）
5. 执行退网流程

**影响**:
- DID 标记为 deactivated
- 撤销所有已签发 Ticket
- 删除 DNS 记录
- 移除 VPN 配置
- 审计日志归档

---

## 6. 页面结构

```
# 联盟管理
/federation                     # 联盟概览 + 成员列表
/federation/votes               # 待处理投票
/federation/votes/:id           # 投票详情
/federation/:did                # 成员详情

# 机构节点管理
/nodes                          # 节点列表
/nodes/applications             # 入网申请列表
/nodes/applications/:id         # 申请详情/审核
/nodes/:did                     # 节点详情
```

---

## 7. 机构节点 Mock 数据结构

### 5.1 节点列表 Mock

```typescript
interface Node {
  did: string
  name: string
  nameEn?: string
  role: 'ISSUER' | 'AUDITOR' | 'CUSTODIAN'
  status: 'PENDING' | 'APPROVED' | 'CONFIGURING' | 'OFFLINE' | 'ONLINE' | 'SUSPENDED' | 'DEACTIVATED' | 'REJECTED'
  subdomain: string
  vpnIp: string
  registrationNumber: string
  jurisdiction: string
  address: string
  contact: {
    name: string
    title: string
    email: string
    phone: string
  }
  technical: {
    publicKey: JsonWebKey
    deploymentEnv: 'ON_PREMISE' | 'CLOUD' | 'HYBRID'
    sidecarVersion?: string
    auditAgentVersion?: string
  }
  metrics?: {
    vpnStatus: 'CONNECTED' | 'DISCONNECTED'
    sidecarStatus: 'HEALTHY' | 'UNHEALTHY'
    vaultStatus: 'HEALTHY' | 'UNHEALTHY'
    cpuUsage: number
    memoryUsage: number
    diskUsage: number
    activeConnections: number
  }
  createdAt: string
  approvedAt?: string
  lastHeartbeat?: string
}
```

### 5.2 入网申请 Mock

```typescript
interface NodeApplication {
  id: string
  applicant: {
    legalName: string
    legalNameEn?: string
    registrationNumber: string
    jurisdiction: string
    address: string
  }
  contact: {
    name: string
    title: string
    email: string
    phone: string
  }
  technical: {
    publicKey: JsonWebKey
    preferredAlias: string
    expectedRole: 'ISSUER' | 'AUDITOR' | 'CUSTODIAN'
    deploymentEnv: 'ON_PREMISE' | 'CLOUD' | 'HYBRID'
  }
  kybDocuments: Array<{
    type: 'BUSINESS_LICENSE' | 'LEGAL_OPINION' | 'ID_CARD' | 'QUALIFICATION'
    fileHash: string
    fileName: string
    uploadedAt: string
  }>
  votes: Array<{
    voter: string
    voterName: string
    approve: boolean
    comment?: string
    votedAt: string
  }>
  status: 'PENDING' | 'VOTING' | 'APPROVED' | 'REJECTED'
  submittedAt: string
  decidedAt?: string
  rejectionReason?: string
}
```

### 5.3 事件日志 Mock

```typescript
interface NodeEvent {
  id: string
  nodeDid: string
  type: 'APPLY' | 'APPROVE' | 'REJECT' | 'CONFIG' | 'ONLINE' | 'OFFLINE' | 'SUSPEND' | 'RESUME' | 'DEACTIVATE'
  description: string
  operator?: string
  operatorName?: string
  createdAt: string
  metadata?: Record<string, unknown>
}
```

---

## 8. 交互规范

### 6.1 状态颜色

| 状态 | 颜色 | 说明 |
|------|------|------|
| ONLINE | 绿色 | #22C55E |
| OFFLINE | 灰色 | #6B7280 |
| PENDING | 黄色 | #EAB308 |
| SUSPENDED | 橙色 | #F97316 |
| DEACTIVATED | 红色 | #EF4444 |

### 6.2 操作确认

| 操作 | 确认方式 |
|------|----------|
| 审核通过 | 普通确认弹窗 |
| 审核拒绝 | 普通确认弹窗 + 必填原因 |
| 暂停节点 | 普通确认弹窗 + 必填原因 |
| 恢复节点 | 普通确认弹窗 |
| 强制退网 | 危险操作弹窗 + 输入节点名称确认 |

### 6.3 加载状态

- 列表加载：骨架屏
- 详情加载：内容区骨架屏
- 操作提交：按钮 loading + 禁用

### 6.4 错误处理

- 网络错误：Toast 提示 + 重试按钮
- 权限不足：Toast 提示
- 操作失败：Toast 提示 + 显示错误原因

---

## 9. 权限控制

### 联盟管理权限

| 操作 | 所需权限 |
|------|----------|
| 查看联盟状态 | federation:read |
| 查看成员列表 | federation:read |
| 查看成员详情 | federation:read |
| 发起投票 | federation:vote |
| 参与投票 | federation:vote |

### 机构节点管理权限

| 操作 | 所需权限 |
|------|----------|
| 查看节点列表 | node:read |
| 查看节点详情 | node:read |
| 审核入网申请 | node:approve |
| 暂停节点 | node:suspend |
| 恢复节点 | node:suspend |
| 强制退网 | node:deactivate |

---

## 10. 后续迭代

- [ ] 批量操作（批量暂停、批量导出）
- [ ] 节点健康度评分
- [ ] 节点对比功能
- [ ] 配置包重新下发
- [ ] 证书续期管理
