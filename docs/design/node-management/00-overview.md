# 节点管理 - 总体设计

**版本**: 1.0.0  
**更新日期**: 2026-01-28

---

## 1. 功能概述

节点管理包含两大模块：

| 模块             | 说明                                 | 用户角色            |
| ---------------- | ------------------------------------ | ------------------- |
| **联盟管理**     | PoA 验证节点治理、共识监控、投票决策 | Trust Anchor 管理员 |
| **机构节点管理** | Data Sovereign 节点全生命周期管理    | Trust Anchor 管理员 |

---

## 2. 文档结构

| 文件                       | 内容                       |
| -------------------------- | -------------------------- |
| `00-overview.md`           | 总体设计（本文档）         |
| `01-types.md`              | 类型定义                   |
| `02-node-list.md`          | 节点列表功能               |
| `03-node-application.md`   | 节点入网申请功能（机构端） |
| `04-application-review.md` | 入网申请审核功能（管理端） |
| `05-node-detail.md`        | 节点详情功能               |
| `06-node-operations.md`    | 节点操作（暂停/恢复/退网） |
| `07-federation.md`         | 联盟管理功能               |
| `08-governance-voting.md`  | 治理投票功能               |

---

## 3. 系统架构

### 3.1 目录结构

```
src/
├── api/
│   ├── federation.ts          # 联盟 API
│   └── nodes.ts               # 节点管理 API
├── components/
│   ├── federation/            # 联盟相关组件
│   │   ├── FederationStatusCard.tsx
│   │   ├── MemberCard.tsx
│   │   ├── VoteCard.tsx
│   │   ├── CastVoteModal.tsx
│   │   └── index.ts
│   └── nodes/                 # 节点相关组件
│       ├── NodeStatusBadge.tsx
│       ├── NodeRoleBadge.tsx
│       ├── NodeCard.tsx
│       ├── NodeMetrics.tsx
│       ├── NodeTimeline.tsx
│       ├── ApplicationCard.tsx
│       ├── KYBDocumentList.tsx
│       ├── SuspendModal.tsx
│       ├── ResumeModal.tsx
│       ├── DeactivateModal.tsx
│       ├── ApproveModal.tsx
│       ├── RejectModal.tsx
│       └── index.ts
├── pages/
│   ├── federation/
│   │   ├── FederationPage.tsx       # /federation
│   │   ├── MemberDetailPage.tsx     # /federation/:did
│   │   ├── VotesPage.tsx            # /federation/votes
│   │   └── VoteDetailPage.tsx       # /federation/votes/:id
│   └── nodes/
│       ├── NodeListPage.tsx         # /nodes
│       ├── NodeDetailPage.tsx       # /nodes/:did
│       ├── ApplicationsPage.tsx     # /nodes/applications
│       └── ApplicationDetailPage.tsx # /nodes/applications/:id
└── types/
    └── node.ts                # 节点 & 联盟类型
```

### 3.2 路由配置

```typescript
// 机构节点管理
<Route path="/nodes" element={<NodeListPage />} />
<Route path="/nodes/applications" element={<ApplicationsPage />} />
<Route path="/nodes/applications/:id" element={<ApplicationDetailPage />} />
<Route path="/nodes/:did" element={<NodeDetailPage />} />

// 联盟管理
<Route path="/federation" element={<FederationPage />} />
<Route path="/federation/votes" element={<VotesPage />} />
<Route path="/federation/votes/:id" element={<VoteDetailPage />} />
<Route path="/federation/:did" element={<MemberDetailPage />} />
```

### 3.3 导航结构

```
├── 节点管理
│   ├── 机构节点        → /nodes
│   ├── 入网申请        → /nodes/applications
│   └── 联盟管理        → /federation
│       └── 治理投票    → /federation/votes
```

---

## 4. 节点生命周期

```
┌─────────┐     ┌──────────┐     ┌─────────────┐     ┌─────────┐
│ PENDING │────▶│ APPROVED │────▶│ CONFIGURING │────▶│ OFFLINE │
└─────────┘     └──────────┘     └─────────────┘     └─────────┘
     │                                                     │
     ▼                                                     ▼
┌──────────┐                                         ┌─────────┐
│ REJECTED │                                         │ ONLINE  │
└──────────┘                                         └─────────┘
                                                          │
                                                          ▼
                                                    ┌───────────┐
                                                    │ SUSPENDED │
                                                    └───────────┘
                                                          │
                                                          ▼
                                                   ┌─────────────┐
                                                   │ DEACTIVATED │
                                                   └─────────────┘
```

| 状态          | 说明               | 可执行操作     |
| ------------- | ------------------ | -------------- |
| `PENDING`     | 入网申请审核中     | 审核通过/拒绝  |
| `APPROVED`    | 审核通过，等待配置 | 生成配置       |
| `CONFIGURING` | 配置生成中         | 下载配置包     |
| `OFFLINE`     | 已配置，等待上线   | -              |
| `ONLINE`      | 正常运行           | 暂停、强制退网 |
| `SUSPENDED`   | 已暂停服务         | 恢复、强制退网 |
| `DEACTIVATED` | 已退网             | -（只读）      |
| `REJECTED`    | 审核拒绝           | -（只读）      |

---

## 5. 权限矩阵

### 5.1 机构节点权限

| 操作          | 权限标识          | 说明           |
| ------------- | ----------------- | -------------- |
| 查看节点列表  | `node:read`       | 列表、详情     |
| 审核入网申请  | `node:approve`    | 通过/拒绝申请  |
| 暂停/恢复节点 | `node:suspend`    | 暂停、恢复操作 |
| 强制退网      | `node:deactivate` | 危险操作       |

### 5.2 联盟管理权限

| 操作         | 权限标识          | 说明           |
| ------------ | ----------------- | -------------- |
| 查看联盟状态 | `federation:read` | 成员列表、详情 |
| 参与投票     | `federation:vote` | 投票决策       |

---

## 6. UI 规范

### 6.1 状态颜色

| 状态        | 颜色 | Tailwind Class                  |
| ----------- | ---- | ------------------------------- |
| ONLINE      | 绿色 | `bg-green-100 text-green-800`   |
| OFFLINE     | 灰色 | `bg-gray-100 text-gray-800`     |
| PENDING     | 黄色 | `bg-yellow-100 text-yellow-800` |
| SUSPENDED   | 橙色 | `bg-orange-100 text-orange-800` |
| DEACTIVATED | 红色 | `bg-red-100 text-red-800`       |
| APPROVED    | 绿色 | `bg-green-100 text-green-800`   |
| REJECTED    | 红色 | `bg-red-100 text-red-800`       |

### 6.2 交互模式

| 操作类型     | 确认方式                |
| ------------ | ----------------------- |
| 普通操作     | 简单确认弹窗            |
| 需说明的操作 | 弹窗 + 必填原因         |
| 危险操作     | 危险弹窗 + 输入名称确认 |

---

## 7. 实现阶段

| 阶段    | 内容                       | 优先级 |
| ------- | -------------------------- | ------ |
| Phase 1 | 类型定义、API、共享组件    | P0     |
| Phase 2 | 节点列表、节点详情         | P0     |
| Phase 3 | 入网申请审核               | P0     |
| Phase 4 | 节点操作（暂停/恢复/退网） | P1     |
| Phase 5 | 联盟管理、治理投票         | P1     |
