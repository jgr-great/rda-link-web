# 节点管理 - 节点列表

**页面路径**: `/nodes`  
**页面组件**: `src/pages/nodes/NodeListPage.tsx`

---

## 1. 功能说明

展示所有机构节点的列表，支持筛选、搜索、排序和分页。

---

## 2. 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│ 页面标题: 机构节点                          [+ 入网申请审核]    │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ │
│ │   总节点    │ │   在线     │ │   待审核   │ │   已暂停    │ │
│ │     15     │ │     12     │ │      3     │ │      1      │ │
│ └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│ 筛选: [状态 ▼] [角色 ▼]    搜索: [________________] 🔍          │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 节点名称          │ DID              │ 角色   │ 状态  │ ... │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ 上海律盟律师事务所 │ did:natp:node:... │ ISSUER │ 🟢在线 │ ... │ │
│ │ 北京会计师事务所   │ did:natp:node:... │ AUDITOR│ 🟢在线 │ ... │ │
│ │ ...              │ ...              │ ...    │ ...   │ ... │ │
│ └─────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│ 共 15 条记录                              [< 1 2 3 ... 5 >]     │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. 数据流程

### 3.1 页面加载流程

```mermaid
flowchart LR
    A[进入页面] --> B[获取统计数据]
    A --> C[获取节点列表]
    B --> D[显示统计卡片]
    C --> E[显示节点表格]
```

### 3.2 时序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as NodeListPage
    participant API as nodesApi
    participant B as Backend

    U->>P: 访问 /nodes
    par 并行请求
        P->>API: getStats()
        API->>B: GET /nodes/stats
        B->>API: { stats }
        API->>P: 返回统计数据
    and
        P->>API: list({ page: 1 })
        API->>B: GET /nodes
        B->>API: { nodes[], total }
        API->>P: 返回节点列表
    end
    P->>U: 渲染页面
```

### 3.3 筛选流程

```mermaid
flowchart TD
    A[用户选择筛选条件] --> B[更新 URL 参数]
    B --> C[重置分页到第1页]
    C --> D[调用 API 获取数据]
    D --> E{请求成功?}
    E -->|是| F[更新列表数据]
    E -->|否| G[显示错误提示]
    F --> H[渲染表格]
```

---

## 4. 筛选功能

### 4.1 状态筛选

| 选项   | 值            | 说明       |
| ------ | ------------- | ---------- |
| 全部   | -             | 不筛选     |
| 在线   | `ONLINE`      | 正常运行   |
| 离线   | `OFFLINE`     | 等待上线   |
| 待审核 | `PENDING`     | 申请审核中 |
| 已暂停 | `SUSPENDED`   | 已暂停服务 |
| 已退网 | `DEACTIVATED` | 已退网     |

### 4.2 角色筛选

| 选项   | 值          | 说明         |
| ------ | ----------- | ------------ |
| 全部   | -           | 不筛选       |
| 发行方 | `ISSUER`    | 资产发行机构 |
| 审计方 | `AUDITOR`   | 审计机构     |
| 托管方 | `CUSTODIAN` | 托管机构     |

### 4.3 搜索

- 搜索字段：节点名称、DID
- 输入防抖：300ms
- 最小字符：2 个字符

---

## 5. 列表字段

| 字段     | 说明                     | 宽度 | 排序     |
| -------- | ------------------------ | ---- | -------- |
| 节点名称 | 机构法定名称             | 25%  | ✓        |
| DID      | 节点标识（截断显示）     | 20%  | -        |
| 角色     | ISSUER/AUDITOR/CUSTODIAN | 10%  | -        |
| 状态     | 带颜色的状态标签         | 10%  | ✓        |
| 子域名   | xxx.rwa.com              | 15%  | -        |
| 入网时间 | 审核通过时间             | 10%  | ✓ (默认) |
| 最后心跳 | 相对时间                 | 10%  | ✓        |

---

## 6. 交互说明

### 6.1 点击节点行

```
点击节点行 → 跳转到节点详情页 /nodes/:did
```

### 6.2 点击「入网申请审核」按钮

```
点击按钮 → 跳转到申请列表页 /nodes/applications
```

### 6.3 筛选变化

```
选择筛选条件 → 更新 URL 参数 → 重新请求列表 → 更新显示
```

### 6.4 分页

```
点击页码 → 更新 URL 参数 page → 请求对应页数据 → 更新列表
```

---

## 7. 状态管理

```typescript
interface NodeListState {
  // 统计数据
  stats: {
    total: number;
    online: number;
    pending: number;
    suspended: number;
  };

  // 列表数据
  nodes: OrganizationNode[];
  loading: boolean;
  error: string | null;

  // 分页
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };

  // 筛选
  filters: {
    status: NodeStatus[];
    role: NodeRole[];
    search: string;
  };

  // 排序
  sort: {
    field: "name" | "approvedAt" | "lastHeartbeat";
    order: "asc" | "desc";
  };
}
```

---

## 8. API 调用

### 8.1 获取统计

```typescript
// GET /api/nodes/stats
nodesApi.getStats(): Promise<{
  total: number
  online: number
  pending: number
  suspended: number
}>
```

### 8.2 获取列表

```typescript
// GET /api/nodes?status=ONLINE&role=ISSUER&page=1&pageSize=20
nodesApi.list(params: NodeListRequest): Promise<PaginatedResponse<OrganizationNode>>

interface NodeListRequest {
  status?: NodeStatus[]
  role?: NodeRole[]
  search?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}
```

---

## 9. 组件拆分

| 组件              | 说明       | 路径                                   |
| ----------------- | ---------- | -------------------------------------- |
| `NodeListPage`    | 页面容器   | `pages/nodes/NodeListPage.tsx`         |
| `NodeStatsCards`  | 统计卡片组 | `components/nodes/NodeStatsCards.tsx`  |
| `NodeFilters`     | 筛选器组件 | `components/nodes/NodeFilters.tsx`     |
| `NodeTable`       | 节点表格   | `components/nodes/NodeTable.tsx`       |
| `NodeStatusBadge` | 状态标签   | `components/nodes/NodeStatusBadge.tsx` |
| `NodeRoleBadge`   | 角色标签   | `components/nodes/NodeRoleBadge.tsx`   |

---

## 10. 空状态

### 10.1 无节点数据

```
┌─────────────────────────────────────┐
│         📭 暂无节点数据              │
│                                     │
│    还没有任何机构节点入网            │
│                                     │
└─────────────────────────────────────┘
```

### 10.2 筛选无结果

```
┌─────────────────────────────────────┐
│         🔍 未找到匹配结果            │
│                                     │
│    尝试调整筛选条件                  │
│                                     │
│         [清除筛选]                   │
└─────────────────────────────────────┘
```

---

## 11. 加载状态

- 首次加载：显示骨架屏
- 筛选/分页：表格区域显示 loading 遮罩
- 刷新：右上角显示刷新图标旋转
