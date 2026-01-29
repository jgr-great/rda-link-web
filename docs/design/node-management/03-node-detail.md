# 节点管理 - 节点详情

**页面路径**: `/nodes/:did`  
**页面组件**: `src/pages/nodes/NodeDetailPage.tsx`

---

## 1. 功能说明

展示单个机构节点的完整信息，包括基本信息、技术配置、运行状态、事件日志，以及节点操作入口。

---

## 2. 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│ ← 返回列表    上海律盟律师事务所                                 │
│               did:natp:node:law-alliance-sh                     │
│               [ISSUER] [🟢 在线]                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────────────────────┐ ┌─────────────────────────────┐ │
│ │ 基本信息                     │ │ 联系人信息                   │ │
│ │                             │ │                             │ │
│ │ 机构名称: 上海律盟律师事务所  │ │ 联系人: 张三                 │ │
│ │ 英文名称: Law Alliance SH   │ │ 职位: IT Director           │ │
│ │ 注册号: 91310000...         │ │ 邮箱: zhangsan@law.com      │ │
│ │ 注册地: 上海市               │ │ 电话: 138****1234           │ │
│ │ 地址: 上海市浦东新区...       │ │                             │ │
│ └─────────────────────────────┘ └─────────────────────────────┘ │
│                                                                 │
│ ┌─────────────────────────────┐ ┌─────────────────────────────┐ │
│ │ 技术配置                     │ │ 运行状态                     │ │
│ │                             │ │                             │ │
│ │ 子域名: law-sh.rwa.com      │ │ VPN: 🟢 已连接               │ │
│ │ VPN IP: 10.0.15.100        │ │ Sidecar: 🟢 健康             │ │
│ │ 部署环境: 本地部署           │ │ Vault: 🟢 健康               │ │
│ │ Sidecar: v1.2.0            │ │ CPU: 15.2%                  │ │
│ │ Audit Agent: v1.1.0        │ │ 内存: 45.8%                  │ │
│ │ 公钥: [查看详情]            │ │ 磁盘: 32.1%                  │ │
│ └─────────────────────────────┘ └─────────────────────────────┘ │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ 事件日志                                           [刷新] │   │
│ │                                                           │   │
│ │ 🟢 2025-01-17 09:00  节点上线                    系统     │   │
│ │ ⚙️ 2025-01-16 14:05  配置下发                    系统     │   │
│ │ ✅ 2025-01-16 14:00  审核通过                    admin   │   │
│ │ 📝 2025-01-15 10:00  提交入网申请                系统     │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ KYB 材料                                                   │   │
│ │                                                           │   │
│ │ 📄 营业执照.pdf      ✅ 已验证    [查看]                   │   │
│ │ 📄 法律意见书.pdf    ✅ 已验证    [查看]                   │   │
│ │ 📄 法人身份证.pdf    ✅ 已验证    [查看]                   │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│ [暂停服务]                                     [更多 ▼]        │
│                                                 ├─ 强制退网     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. 数据流程

### 3.1 页面加载流程

```mermaid
flowchart TD
    A[进入页面] --> B[解析 URL :did]
    B --> C[请求节点详情]
    C --> D[请求事件日志]
    C --> E[显示基本信息]
    C --> F[显示运行指标]
    D --> G[显示事件日志]
```

### 3.2 时序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as NodeDetailPage
    participant API as nodesApi
    participant B as Backend

    U->>P: 访问 /nodes/:did
    P->>P: 解析 URL 获取 did
    par 并行请求
        P->>API: getDetail(did)
        API->>B: GET /nodes/:did
        B->>API: { node }
        API->>P: 返回节点详情
    and
        P->>API: getEvents(did)
        API->>B: GET /nodes/:did/events
        B->>API: { events[] }
        API->>P: 返回事件日志
    end
    P->>U: 渲染页面
```

### 3.3 操作按钮显示逻辑

```mermaid
flowchart TD
    A[获取节点状态] --> B{状态判断}
    B -->|ONLINE| C[显示: 暂停服务, 强制退网]
    B -->|SUSPENDED| D[显示: 恢复服务, 强制退网]
    B -->|OFFLINE| E[显示: 强制退网]
    B -->|PENDING/DEACTIVATED/REJECTED| F[不显示操作按钮]
```

---

## 4. 信息卡片

### 4.1 基本信息卡片

| 字段     | 说明             | 格式             |
| -------- | ---------------- | ---------------- |
| 机构名称 | 法定名称         | 文本             |
| 英文名称 | 可选             | 文本             |
| 注册号   | 统一社会信用代码 | 文本             |
| 注册地   | 管辖区域         | 文本             |
| 地址     | 详细地址         | 文本             |
| 入网时间 | 审核通过时间     | YYYY-MM-DD HH:mm |

### 4.2 联系人信息卡片

| 字段   | 说明     | 格式                 |
| ------ | -------- | -------------------- |
| 联系人 | 姓名     | 文本                 |
| 职位   | 职位名称 | 文本                 |
| 邮箱   | 联系邮箱 | 邮箱链接             |
| 电话   | 联系电话 | 电话链接（部分隐藏） |

### 4.3 技术配置卡片

| 字段             | 说明                    | 格式            |
| ---------------- | ----------------------- | --------------- |
| 子域名           | 分配的域名              | 链接            |
| VPN IP           | 内网 IP                 | 文本            |
| 部署环境         | ON_PREMISE/CLOUD/HYBRID | 标签            |
| Sidecar 版本     | 版本号                  | 文本            |
| Audit Agent 版本 | 版本号                  | 文本            |
| 公钥             | JWK 格式                | [查看详情] 按钮 |

### 4.4 运行状态卡片

仅当节点状态为 `ONLINE` 或 `SUSPENDED` 时显示。

| 指标     | 说明     | 显示格式              |
| -------- | -------- | --------------------- |
| VPN 状态 | 连接状态 | 🟢 已连接 / 🔴 未连接 |
| Sidecar  | 健康状态 | 🟢 健康 / 🔴 异常     |
| Vault    | 健康状态 | 🟢 健康 / 🔴 异常     |
| CPU      | 使用率   | 进度条 + 百分比       |
| 内存     | 使用率   | 进度条 + 百分比       |
| 磁盘     | 使用率   | 进度条 + 百分比       |
| 活跃连接 | 连接数   | 数字                  |
| 最后心跳 | 心跳时间 | 相对时间              |

---

## 5. 事件日志

### 5.1 日志项格式

```
[图标] [时间]  [事件描述]                    [操作人]
```

### 5.2 事件类型与图标

| 类型       | 图标 | 描述         |
| ---------- | ---- | ------------ |
| APPLY      | 📝   | 提交入网申请 |
| APPROVE    | ✅   | 审核通过     |
| REJECT     | ❌   | 审核拒绝     |
| CONFIG     | ⚙️   | 配置下发     |
| ONLINE     | 🟢   | 节点上线     |
| OFFLINE    | 🔴   | 节点离线     |
| SUSPEND    | ⏸️   | 暂停服务     |
| RESUME     | ▶️   | 恢复服务     |
| DEACTIVATE | 🚫   | 强制退网     |

---

## 6. 操作按钮

根据节点状态显示不同操作：

| 当前状态      | 可用操作           |
| ------------- | ------------------ |
| `ONLINE`      | 暂停服务、强制退网 |
| `SUSPENDED`   | 恢复服务、强制退网 |
| `OFFLINE`     | 强制退网           |
| `PENDING`     | - (无操作)         |
| `DEACTIVATED` | - (无操作)         |
| `REJECTED`    | - (无操作)         |

---

## 7. 状态管理

```typescript
interface NodeDetailState {
  // 节点数据
  node: OrganizationNode | null;
  loading: boolean;
  error: string | null;

  // 事件日志
  events: NodeEvent[];
  eventsLoading: boolean;

  // 弹窗状态
  modals: {
    publicKey: boolean; // 公钥详情弹窗
    suspend: boolean; // 暂停弹窗
    resume: boolean; // 恢复弹窗
    deactivate: boolean; // 退网弹窗
    kybDocument: string | null; // 当前查看的 KYB 文档
  };

  // 操作状态
  operating: boolean;
}
```

---

## 8. API 调用

### 8.1 获取详情

```typescript
// GET /api/nodes/:did
nodesApi.getDetail(did: string): Promise<OrganizationNode>
```

### 8.2 获取事件

```typescript
// GET /api/nodes/:did/events
nodesApi.getEvents(did: string): Promise<NodeEvent[]>
```

---

## 9. 组件拆分

| 组件                | 说明                    | 路径                                     |
| ------------------- | ----------------------- | ---------------------------------------- |
| `NodeDetailPage`    | 页面容器                | `pages/nodes/NodeDetailPage.tsx`         |
| `NodeDetailHeader`  | 头部（名称、DID、状态） | `components/nodes/NodeDetailHeader.tsx`  |
| `NodeBasicInfo`     | 基本信息卡片            | `components/nodes/NodeBasicInfo.tsx`     |
| `NodeContactInfo`   | 联系人卡片              | `components/nodes/NodeContactInfo.tsx`   |
| `NodeTechnicalInfo` | 技术配置卡片            | `components/nodes/NodeTechnicalInfo.tsx` |
| `NodeMetricsCard`   | 运行状态卡片            | `components/nodes/NodeMetricsCard.tsx`   |
| `NodeTimeline`      | 事件日志                | `components/nodes/NodeTimeline.tsx`      |
| `KYBDocumentList`   | KYB 材料列表            | `components/nodes/KYBDocumentList.tsx`   |
| `PublicKeyModal`    | 公钥详情弹窗            | `components/nodes/PublicKeyModal.tsx`    |

---

## 10. 错误状态

### 10.1 节点不存在

```
┌─────────────────────────────────────┐
│         ❌ 节点不存在                │
│                                     │
│    未找到 DID 为 xxx 的节点          │
│                                     │
│         [返回列表]                   │
└─────────────────────────────────────┘
```

### 10.2 加载失败

```
┌─────────────────────────────────────┐
│         ⚠️ 加载失败                  │
│                                     │
│    网络错误，请稍后重试              │
│                                     │
│         [重试]                       │
└─────────────────────────────────────┘
```

---

## 11. 响应式设计

- **桌面端**: 2 列布局
- **平板**: 2 列布局，卡片宽度自适应
- **移动端**: 单列布局
