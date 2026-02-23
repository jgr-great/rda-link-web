# 资产模块 - 类型定义

**文件路径**: `src/types/asset.ts`

---

## 1. 资产列表项

### 1.1 AssetListItem

```typescript
/**
 * 资产列表项
 */
export interface AssetListItem {
  /** 资产 ID */
  id: string;
  /** 资产名称 */
  name: string;
  /** 资产类型 */
  type: AssetType;
  /** 资产状态 */
  status: AssetStatus;
  /** 发行方 DID */
  issuerDid: string;
  /** 发行方名称（可选，可由 DID 解析得到） */
  issuerName?: string;
  /** 合规状态 */
  complianceStatus: ComplianceStatus;
  /** 简介（列表可截断） */
  summary?: string;
  /** 是否仅限合格投资者 */
  accreditedOnly?: boolean;
  /** 创建时间 */
  createdAt: string;
  /** 更新时间 */
  updatedAt?: string;
}
```

### 1.2 AssetType

```typescript
/**
 * 资产类型
 */
export type AssetType =
  | "BOND"        // 债券
  | "EQUITY"      // 股权
  | "FUND"        // 基金
  | "REAL_ESTATE" // 不动产
  | "OTHER";

/**
 * 资产类型配置
 */
export const ASSET_TYPE_CONFIG: Record<
  AssetType,
  { label: string; labelEn: string; description: string }
> = {
  BOND: {
    label: "债券",
    labelEn: "Bond",
    description: "固定收益类债券",
  },
  EQUITY: {
    label: "股权",
    labelEn: "Equity",
    description: "股权类资产",
  },
  FUND: {
    label: "基金",
    labelEn: "Fund",
    description: "基金份额",
  },
  REAL_ESTATE: {
    label: "不动产",
    labelEn: "Real Estate",
    description: "不动产收益权",
  },
  OTHER: {
    label: "其他",
    labelEn: "Other",
    description: "其他 RWA 资产",
  },
};
```

### 1.3 AssetStatus

```typescript
/**
 * 资产状态
 */
export type AssetStatus =
  | "ACTIVE"    // 可交易/可投资
  | "PENDING"   // 待上架
  | "SUSPENDED" // 已暂停
  | "CLOSED";   // 已结束

/**
 * 资产状态配置
 */
export const ASSET_STATUS_CONFIG: Record<
  AssetStatus,
  { label: string; color: string; bgColor: string }
> = {
  ACTIVE: {
    label: "在售",
    color: "text-green-800",
    bgColor: "bg-green-100",
  },
  PENDING: {
    label: "待上架",
    color: "text-yellow-800",
    bgColor: "bg-yellow-100",
  },
  SUSPENDED: {
    label: "已暂停",
    color: "text-orange-800",
    bgColor: "bg-orange-100",
  },
  CLOSED: {
    label: "已结束",
    color: "text-gray-800",
    bgColor: "bg-gray-100",
  },
};
```

### 1.4 ComplianceStatus

```typescript
/**
 * 合规状态
 */
export type ComplianceStatus =
  | "VERIFIED"   // 已核验
  | "PENDING"    // 审核中
  | "REJECTED";  // 未通过

/**
 * 合规状态配置
 */
export const COMPLIANCE_STATUS_CONFIG: Record<
  ComplianceStatus,
  { label: string; color: string; bgColor: string }
> = {
  VERIFIED: {
    label: "已合规",
    color: "text-green-800",
    bgColor: "bg-green-100",
  },
  PENDING: {
    label: "审核中",
    color: "text-yellow-800",
    bgColor: "bg-yellow-100",
  },
  REJECTED: {
    label: "未通过",
    color: "text-red-800",
    bgColor: "bg-red-100",
  },
};
```

---

## 2. 资产详情

### 2.1 AssetDetail

```typescript
/**
 * 资产详情（在列表项基础上扩展）
 */
export interface AssetDetail extends AssetListItem {
  /** 详细描述 */
  description?: string;
  /** 发行方信息（扩展） */
  issuer?: AssetIssuerInfo;
  /** 合规说明 */
  complianceNote?: string;
  /** 所需最低 KYC 等级（用于投资按钮联动） */
  requiredKycLevel?: "BASIC" | "STANDARD" | "ACCREDITED";
  /** 资产 URI（用于协议 GET /assets/{uri}/endorsements） */
  assetUri?: string;
}
```

### 2.2 AssetIssuerInfo

```typescript
/**
 * 发行方信息（详情页展示）
 */
export interface AssetIssuerInfo {
  /** 发行方 DID */
  did: string;
  /** 机构名称 */
  name: string;
  /** 英文名称 */
  nameEn?: string;
  /** 管辖区域 */
  jurisdiction?: string;
}
```

---

## 3. API 请求/响应类型

### 3.1 列表请求

```typescript
/**
 * 资产列表请求参数
 */
export interface AssetListRequest {
  /** 页码，从 1 开始 */
  page?: number;
  /** 每页条数 */
  pageSize?: number;
  /** 资产状态筛选，多选 */
  status?: AssetStatus[];
  /** 资产类型筛选，多选 */
  type?: AssetType[];
  /** 发行方 DID 筛选 */
  issuer?: string;
  /** 关键词搜索（名称、简介等） */
  search?: string;
  /** 排序字段 */
  sortBy?: "createdAt" | "name" | "updatedAt";
  /** 排序方向 */
  sortOrder?: "asc" | "desc";
}
```

### 3.2 分页响应

与项目现有 `PaginatedResponse<T>` 保持一致（见 `src/types/index.ts`）：

```typescript
interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}
```

- 列表 API 返回 `PaginatedResponse<AssetListItem>`。
- 若后端使用 `page`/`pageSize`，前端在请求前转换为 `limit`/`offset` 或在 API 层做字段映射。

---

## 4. 发行方资产清单 (Manifest) 类型

协议背景：轻节点（Data Sovereign / 发行方）通过「资产注册代理」扫描 Vault 生成 `{ path, sha256, size }` 列表，构建 Merkle Tree，将 Root 提交至主节点 `POST /natp/v1/ledger/anchor_asset`，用于公示资产底库状态、防篡改。前端按发行方 DID 查询其已上链的资产清单。

### 4.1 IssuerAssetManifest

```typescript
/**
 * 发行方资产清单 (Manifest)
 * 对应协议中轻节点提交的 anchor_asset 清单
 */
export interface IssuerAssetManifest {
  /** 发行方 DID */
  issuerDid: string;
  /** 发行方名称（可选） */
  issuerName?: string;
  /** Manifest 唯一标识（如 root CID 或 backend 的 manifest_id） */
  manifestId: string;
  /** Merkle Root 哈希（上链指纹） */
  manifestRoot: string;
  /** 锚定状态 */
  anchorStatus: "pending" | "confirmed" | "failed";
  /** 锚定区块号（confirmed 时） */
  blockNumber?: number;
  /** 锚定时间 */
  anchoredAt?: string;
  /** 清单提交/生成时间 */
  submittedAt: string;
  /** 清单条目列表 */
  entries: ManifestEntry[];
  /** 条目总数 */
  totalEntries: number;
}
```

### 4.2 ManifestEntry

```typescript
/**
 * Manifest 单条条目（资源元数据）
 * 与协议中 { path, sha256, size } 对应
 */
export interface ManifestEntry {
  /** 资源路径（相对 Vault 根） */
  path: string;
  /** 文件 SHA256 哈希 */
  sha256: string;
  /** 文件大小（字节） */
  size: number;
  /** 可选：与业务资产 ID 的关联 */
  assetId?: string;
}
```

### 4.3 历史 Manifest（可选）

若后端支持按发行方查询历史 manifest 列表（用于审计/追溯）：

```typescript
/**
 * Manifest 历史摘要（列表项）
 */
export interface IssuerManifestSummary {
  manifestId: string;
  manifestRoot: string;
  anchorStatus: "pending" | "confirmed" | "failed";
  anchoredAt?: string;
  submittedAt: string;
  totalEntries: number;
}
```

---

## 5. 与 DID 能力相关的类型

- 能力类型已存在于 `src/types/index.ts`：`DIDCapability`，包含 `ASSET_VIEW`、`ASSET_INVEST`、`ASSET_INVEST_ACCREDITED`。
- 资产模块通过 `useHasCapability(capability)`（`stores/auth.ts`）判断，不新增类型；详情页可根据 `AssetDetail.requiredKycLevel` 与 `ASSET_INVEST_ACCREDITED` 决定「投资」按钮是否可用。
