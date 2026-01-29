# 节点管理 - 节点操作

**触发位置**: 节点详情页 `/nodes/:did`

---

## 1. 功能说明

对已入网的机构节点执行管理操作，包括：

| 操作     | 说明             | 危险等级 |
| -------- | ---------------- | -------- |
| 暂停服务 | 临时停止节点服务 | 中       |
| 恢复服务 | 恢复已暂停的节点 | 低       |
| 强制退网 | 永久移除节点     | 高       |

---

## 2. 暂停服务

### 2.1 功能说明

暂停节点的对外服务，节点无法接收新请求，但已签发的 Ticket 仍可验证，VPN 连接保持。

### 2.2 触发条件

- 节点状态为 `ONLINE`
- 用户拥有 `node:suspend` 权限

### 2.3 操作流程

```mermaid
flowchart TD
    A[点击「暂停」] --> B[弹出确认弹窗]
    B --> C[填写暂停原因<br/>必填]
    C --> D{原因有效?}
    D -->|否| C
    D -->|是| E[钱包签名确认]
    E --> F{签名成功?}
    F -->|否| G[操作取消]
    F -->|是| H[调用暂停 API]
    H --> I{API 成功?}
    I -->|否| J[显示错误]
    I -->|是| K[暂停成功<br/>状态→SUSPENDED]
    K --> L[刷新页面]
```

### 2.4 暂停弹窗

```
┌─────────────────────────────────────────────┐
│ 暂停节点服务                            [×] │
├─────────────────────────────────────────────┤
│                                             │
│ ⚠️ 您确定要暂停该节点的服务吗？              │
│                                             │
│ 节点名称: 上海律盟律师事务所                 │
│ 节点 DID: did:natp:node:law-alliance-sh    │
│                                             │
│ 暂停原因 (必填):                            │
│ ┌─────────────────────────────────────────┐ │
│ │                                         │ │
│ │                                         │ │
│ └─────────────────────────────────────────┘ │
│                                             │
│ 暂停后的影响:                               │
│ • 节点无法接收新请求                        │
│ • 已签发的 Ticket 仍可验证                  │
│ • VPN 连接保持                             │
│ • 可随时恢复服务                           │
│                                             │
├─────────────────────────────────────────────┤
│                    [取消]    [确认暂停]     │
└─────────────────────────────────────────────┘
```

### 2.5 时序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as 节点详情页
    participant W as 钱包
    participant API as nodesApi
    participant B as Backend

    U->>P: 点击「暂停」
    P->>P: 打开 SuspendModal
    U->>P: 填写原因并确认
    P->>P: 构造签名消息<br/>SUSPEND:{did}:{reason}:{timestamp}
    P->>W: 请求签名
    W->>U: 显示签名确认
    U->>W: 确认签名
    W->>P: 返回 signature
    P->>API: suspend(did, data)
    API->>B: POST /nodes/:did/suspend
    B->>B: 验证签名
    B->>B: 更新节点状态
    B->>B: 记录事件日志
    B->>API: { success }
    API->>P: 返回结果
    P->>P: 关闭弹窗
    P->>P: 刷新数据
    P->>U: 显示成功提示
```

### 2.6 API

```typescript
// POST /api/nodes/:did/suspend
nodesApi.suspend(did: string, data: SuspendNodeRequest): Promise<void>

interface SuspendNodeRequest {
  reason: string      // 暂停原因
  signature: string   // 钱包签名
  signedAt: number    // 签名时间戳
}
```

---

## 3. 恢复服务

### 3.1 功能说明

恢复已暂停节点的对外服务。

### 3.2 触发条件

- 节点状态为 `SUSPENDED`
- 用户拥有 `node:suspend` 权限

### 3.3 操作流程

```mermaid
flowchart TD
    A[点击「恢复」] --> B[弹出确认弹窗]
    B --> C[钱包签名确认]
    C --> D{签名成功?}
    D -->|否| E[操作取消]
    D -->|是| F[调用恢复 API]
    F --> G{API 成功?}
    G -->|否| H[显示错误]
    G -->|是| I[恢复成功<br/>状态→ONLINE/OFFLINE]
    I --> J[刷新页面]
```

### 3.4 恢复弹窗

```
┌─────────────────────────────────────────────┐
│ 恢复节点服务                            [×] │
├─────────────────────────────────────────────┤
│                                             │
│ 您确定要恢复该节点的服务吗？                 │
│                                             │
│ 节点名称: 上海律盟律师事务所                 │
│ 节点 DID: did:natp:node:law-alliance-sh    │
│                                             │
│ 恢复后:                                     │
│ • 节点将恢复接收新请求                      │
│ • 状态变更为「在线」或「离线」（取决于心跳） │
│                                             │
├─────────────────────────────────────────────┤
│                    [取消]    [确认恢复]     │
└─────────────────────────────────────────────┘
```

### 3.5 API

```typescript
// POST /api/nodes/:did/resume
nodesApi.resume(did: string, data: ResumeNodeRequest): Promise<void>

interface ResumeNodeRequest {
  signature: string   // 钱包签名
  signedAt: number    // 签名时间戳
}
```

---

## 4. 强制退网

### 4.1 功能说明

永久移除节点，撤销所有权限和配置。此操作不可逆。

### 4.2 触发条件

- 节点状态为 `ONLINE`、`OFFLINE` 或 `SUSPENDED`
- 用户拥有 `node:deactivate` 权限

### 4.3 操作影响

| 影响项   | 说明                    |
| -------- | ----------------------- |
| DID 状态 | 标记为 `deactivated`    |
| Ticket   | 撤销所有已签发的 Ticket |
| DNS      | 删除子域名记录          |
| VPN      | 移除 VPN 配置           |
| 审计日志 | 归档保存                |

### 4.4 操作流程

```mermaid
flowchart TD
    A[点击「强制退网」] --> B[弹出确认弹窗]
    B --> C[选择退网原因]
    C --> D[填写详细说明<br/>必填]
    D --> E{说明有效?}
    E -->|否| D
    E -->|是| F[输入节点名称<br/>二次确认]
    F --> G{名称匹配?}
    G -->|否| F
    G -->|是| H[钱包签名确认]
    H --> I{签名成功?}
    I -->|否| J[操作取消]
    I -->|是| K[调用退网 API]
    K --> L{API 成功?}
    L -->|否| M[显示错误]
    L -->|是| N[退网成功]
    N --> O[跳转到节点列表]
```

### 4.5 退网弹窗

```
┌─────────────────────────────────────────────┐
│ ⚠️ 强制退网                             [×] │
├─────────────────────────────────────────────┤
│                                             │
│ 🚨 此操作不可逆，请谨慎操作！                │
│                                             │
│ 节点名称: 上海律盟律师事务所                 │
│ 节点 DID: did:natp:node:law-alliance-sh    │
│                                             │
│ 退网原因:                                   │
│ ○ 违规 - 违反平台规则                       │
│ ○ 欺诈 - 涉嫌欺诈行为                       │
│ ○ 长期离线 - 长时间无法连接                 │
│ ○ KYB 过期 - KYB 材料已过期                 │
│                                             │
│ 详细说明 (必填):                            │
│ ┌─────────────────────────────────────────┐ │
│ │                                         │ │
│ │                                         │ │
│ └─────────────────────────────────────────┘ │
│                                             │
│ 退网后的影响:                               │
│ • DID 将被标记为 deactivated               │
│ • 撤销所有已签发的 Ticket                   │
│ • 删除 DNS 记录                            │
│ • 移除 VPN 配置                            │
│ • 审计日志归档                             │
│                                             │
│ ─────────────────────────────────────────── │
│                                             │
│ 请输入节点名称以确认: 上海律盟律师事务所      │
│ ┌─────────────────────────────────────────┐ │
│ │                                         │ │
│ └─────────────────────────────────────────┘ │
│                                             │
├─────────────────────────────────────────────┤
│                    [取消]    [确认退网]     │
│                              (危险按钮样式)  │
└─────────────────────────────────────────────┘
```

### 4.6 时序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as 节点详情页
    participant W as 钱包
    participant API as nodesApi
    participant B as Backend

    U->>P: 点击「强制退网」
    P->>P: 打开 DeactivateModal
    U->>P: 选择原因 + 填写说明
    U->>P: 输入节点名称确认
    P->>P: 验证名称匹配
    P->>P: 构造签名消息<br/>DEACTIVATE:{did}:{reason}:{details}:{timestamp}
    P->>W: 请求签名
    W->>U: 显示签名确认
    U->>W: 确认签名
    W->>P: 返回 signature
    P->>API: deactivate(did, data)
    API->>B: POST /nodes/:did/deactivate
    B->>B: 验证签名
    B->>B: 标记 DID 为 deactivated
    B->>B: 撤销 Ticket
    B->>B: 删除 DNS 记录
    B->>B: 移除 VPN 配置
    B->>B: 归档审计日志
    B->>API: { success }
    API->>P: 返回结果
    P->>U: 显示成功提示
    P->>P: 跳转到节点列表
```

### 4.7 API

```typescript
// POST /api/nodes/:did/deactivate
nodesApi.deactivate(did: string, data: DeactivateNodeRequest): Promise<void>

interface DeactivateNodeRequest {
  reason: DeactivateReason  // 退网原因
  details: string           // 详细说明
  signature: string         // 钱包签名
  signedAt: number          // 签名时间戳
}

type DeactivateReason = 'VIOLATION' | 'FRAUD' | 'INACTIVE' | 'KYB_EXPIRED'
```

---

## 5. 组件拆分

| 组件              | 说明         | 路径                                   |
| ----------------- | ------------ | -------------------------------------- |
| `SuspendModal`    | 暂停确认弹窗 | `components/nodes/SuspendModal.tsx`    |
| `ResumeModal`     | 恢复确认弹窗 | `components/nodes/ResumeModal.tsx`     |
| `DeactivateModal` | 退网确认弹窗 | `components/nodes/DeactivateModal.tsx` |

---

## 6. 签名消息格式

### 6.1 暂停签名

```
SUSPEND:{did}:{reason}:{timestamp}
```

示例：

```
SUSPEND:did:natp:node:law-alliance-sh:系统维护:1706000000
```

### 6.2 恢复签名

```
RESUME:{did}:{timestamp}
```

示例：

```
RESUME:did:natp:node:law-alliance-sh:1706000000
```

### 6.3 退网签名

```
DEACTIVATE:{did}:{reason}:{details}:{timestamp}
```

示例：

```
DEACTIVATE:did:natp:node:law-alliance-sh:VIOLATION:多次违反平台规则:1706000000
```

---

## 7. 错误处理

| 错误场景     | 处理方式                                 |
| ------------ | ---------------------------------------- |
| 权限不足     | Toast 提示「您没有执行此操作的权限」     |
| 签名取消     | Toast 提示「操作已取消」                 |
| 网络错误     | Toast 提示「网络错误，请稍后重试」       |
| 状态冲突     | Toast 提示「节点状态已变更，请刷新页面」 |
| 名称输入错误 | 按钮禁用，输入框显示错误提示             |
