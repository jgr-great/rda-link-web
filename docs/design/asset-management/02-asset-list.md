# 资产模块 - 资产列表

**页面路径**: `/assets`  
**页面组件**: `src/pages/assets/AssetListPage.tsx`

---

## 1. 功能说明

- 展示 RWA 资产列表，支持分页、筛选、搜索。
- 复用现有 UI 规范：Pagination、ErrorAlert、TableSkeleton、空状态。
- 与 DID 能力联动：无 ASSET_VIEW 时列表可脱敏或仍允许进入详情页由详情页统一做脱敏/引导。

---

## 2. 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│ 页面标题: 资产                                                   │
├─────────────────────────────────────────────────────────────────┤
│ 筛选: [状态 ▼] [类型 ▼] [发行方 ▼]    搜索: [______________] 🔍   │
├─────────────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 资产名称        │ 类型   │ 状态   │ 发行方      │ 合规   │ 时间 │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ RWA 债券 2024-1 │ 债券   │ 在售   │ 上海律盟…   │ 已合规 │ …   │ │
│ │ 某某股权基金 A   │ 基金   │ 在售   │ 北京天信…   │ 已合规 │ …   │ │
│ │ ...            │ ...   │ ...   │ ...        │ ...   │ ... │ │
│ └─────────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────────┤
│ 共 N 条记录 (第 1 页，共 M 页)          [上一页] [下一页]         │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. 需求细化

### 3.1 列表展示

| 需求项     | 说明                                                     |
| ---------- | -------------------------------------------------------- |
| 分页       | 使用 `Pagination` 组件，currentPage（1-based）、totalItems、pageSize、onPageChange |
| 每页条数   | 默认 20，与节点列表一致                                  |
| 列表数据源 | `assetsApi.list(params)`，返回 `PaginatedResponse<AssetListItem>` |

### 3.2 筛选功能

| 筛选项   | 类型       | 说明                               |
| -------- | ---------- | ---------------------------------- |
| 状态     | 多选/单选  | AssetStatus：在售、待上架、已暂停、已结束 |
| 类型     | 多选/单选  | AssetType：债券、股权、基金、不动产、其他 |
| 发行方   | 单选/下拉  | 按 issuerDid 或发行方名称筛选（视后端能力） |
| 搜索     | 文本       | 关键词搜索资产名称、简介，防抖 300ms，最小 2 字符 |

- 筛选变化时重置到第 1 页。

### 3.3 空状态

| 场景           | 文案/行为                                               |
| -------------- | ------------------------------------------------------- |
| 无任何资产     | 表格内居中：「暂无资产」或「暂无资产数据」              |
| 筛选无结果     | 「未找到匹配结果，请尝试调整筛选条件」+ 可选「清除筛选」按钮 |

### 3.4 加载与错误

| 场景           | 行为                                                     |
| -------------- | -------------------------------------------------------- |
| 首次加载      | 表格区域显示 `TableSkeleton`（rows/columns 与列数一致）  |
| 筛选/分页请求  | 可保留表格内容并显示局部 loading，或整表 skeleton，与节点列表一致 |
| 请求失败      | 使用 `ErrorAlert`，message 为接口错误信息，提供 onRetry 重新请求 |

### 3.5 DID 能力与列表页

| 能力/状态    | 列表页表现                                                 |
| ------------ | ---------------------------------------------------------- |
| 未登录       | 可进入路由，列表可展示；点击行可跳转详情，详情页做登录引导   |
| 已登录无 DID | 同上，详情页做「请先创建 DID」引导                         |
| 有 ASSET_VIEW | 正常展示所有列表字段，行可点击进入详情                     |
| 无 ASSET_VIEW | 可选：列表敏感字段脱敏（如发行方名称用 ***），或仍展示由详情页脱敏 |

---

## 4. 数据流程

### 4.1 页面加载流程

```mermaid
flowchart LR
    A[进入 /assets] --> B[读取筛选与分页状态]
    B --> C[调用 assetsApi.list]
    C --> D{成功?}
    D -->|是| E[渲染表格与分页]
    D -->|否| F[显示 ErrorAlert]
```

### 4.2 时序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as AssetListPage
    participant API as assetsApi
    participant B as Backend

    U->>P: 访问 /assets
    P->>API: list({ page, pageSize, status, type, search })
    API->>B: GET /api/v1/assets?...
    B->>API: { data[], pagination }
    API->>P: 返回列表
    P->>U: 渲染表格与分页
```

### 4.3 筛选/分页流程

```mermaid
flowchart TD
    A[用户变更筛选或页码] --> B[更新 state]
    B --> C[筛选变更时 setPage(1)]
    C --> D[useEffect 触发 loadData]
    D --> E[assetsApi.list 新参数]
    E --> F[更新列表与分页]
```

---

## 5. 列表字段

| 字段     | 说明               | 宽度建议 | 排序 |
| -------- | ------------------ | -------- | ---- |
| 资产名称 | name               | 25%      | ✓    |
| 类型     | type，用 ASSET_TYPE_CONFIG 展示 | 10% | -    |
| 状态     | status，用 ASSET_STATUS_CONFIG 标签 | 10% | ✓    |
| 发行方   | issuerName 或 issuerDid 截断 | 20% | -    |
| 合规状态 | complianceStatus   | 10%      | -    |
| 创建时间 | createdAt，格式化为相对或日期 | 15% | ✓（默认） |

- 行可点击整行或「查看」链接，跳转 `/assets/:id`（id 为 AssetListItem.id）。

---

## 6. 状态管理（组件内 state）

```typescript
// 列表数据
const [assets, setAssets] = useState<PaginatedResponse<AssetListItem> | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

// 分页
const [page, setPage] = useState(1);
const pageSize = 20;

// 筛选
const [statusFilter, setStatusFilter] = useState<AssetStatus[]>([]);
const [typeFilter, setTypeFilter] = useState<AssetType[]>([]);
const [searchQuery, setSearchQuery] = useState("");
// 可选：issuerFilter
```

- 筛选变更时 `setPage(1)`；`loadData` 依赖 page、pageSize、statusFilter、typeFilter、searchQuery，在 useEffect 中调用。

---

## 7. API 调用

### 7.1 获取列表

```typescript
// GET /api/v1/assets?page=1&pageSize=20&status=ACTIVE&type=BOND&search=xxx
assetsApi.list(params: AssetListRequest): Promise<PaginatedResponse<AssetListItem>>

interface AssetListRequest {
  page?: number;
  pageSize?: number;
  status?: AssetStatus[];
  type?: AssetType[];
  issuer?: string;
  search?: string;
  sortBy?: "createdAt" | "name" | "updatedAt";
  sortOrder?: "asc" | "desc";
}
```

- 与后端约定：若使用 limit/offset，在 API 层做 page/pageSize 到 limit/offset 的转换，对外统一使用 page/pageSize。

---

## 8. 组件拆分

| 组件             | 说明           | 路径 |
| ---------------- | -------------- | ---- |
| AssetListPage    | 页面容器       | `pages/assets/AssetListPage.tsx` |
| AssetFilters     | 筛选器（可选） | `components/assets/AssetFilters.tsx` |
| AssetTableRow    | 表格行（可选） | `components/assets/AssetTableRow.tsx` |
| AssetStatusBadge | 状态标签       | `components/assets/AssetStatusBadge.tsx` |
| AssetTypeBadge   | 类型标签（可选） | `components/assets/AssetTypeBadge.tsx` |

- 若列表简单，可先不在 components/assets 拆行组件，直接在页面内 map 渲染；Badge 与节点 NodeStatusBadge 风格一致。

---

## 9. 空状态示例

### 9.1 无资产数据

```
┌─────────────────────────────────────┐
│         暂无资产                    │
│                                     │
│    当前还没有可浏览的资产            │
│                                     │
└─────────────────────────────────────┘
```

### 9.2 筛选无结果

```
┌─────────────────────────────────────┐
│         未找到匹配结果              │
│                                     │
│    请尝试调整筛选条件或关键词        │
│                                     │
│         [清除筛选]                  │
└─────────────────────────────────────┘
```

---

## 10. 骨架屏

- 使用 `TableSkeleton rows={5} columns={6}`（列数与表格一致），在 `loading && !assets` 时替换 tbody 或整表占位，与 NodeListPage 一致。
