# 资产模块 - 总体设计

**版本**: 1.0.0  
**更新日期**: 2026-01-30

---

## 1. 功能概述

资产模块是 RWA 业务主场景，位于身份层（DID）与节点层之上，与 DID 能力（ASSET_VIEW、ASSET_INVEST）联动，形成「登录 → 连接钱包 → 创建 DID → 浏览/投资资产」的完整主流程。

| 模块       | 说明                                   | 用户角色           |
| ---------- | -------------------------------------- | ------------------ |
| **资产列表** | 资产浏览、分页、筛选、空状态、骨架屏   | 已登录用户         |
| **资产详情** | 基本信息、发行方、合规状态、与 DID 联动 | 已登录用户（按能力） |
| **发行方资产清单 (Manifest)** | 按发行方 DID 查看其已上链的资产清单指纹与条目 | 已登录用户（按能力） |

---

## 2. 文档结构

| 文件                           | 内容                         |
| ------------------------------ | ---------------------------- |
| `00-overview.md`               | 总体设计（本文档）           |
| `01-types.md`                  | 类型定义                     |
| `02-asset-list.md`            | 资产列表功能                 |
| `03-asset-detail.md`           | 资产详情功能                 |
| `04-did-capability-integration.md` | DID 能力联动规则与脱敏     |
| `05-issuer-manifest.md`       | 发行方资产清单 (Manifest)   |

---

## 3. 系统架构

### 3.1 目录结构

```
src/
├── api/
│   └── assets.ts               # 资产 API（list, getDetail, getManifestByIssuer）
├── components/
│   └── assets/                 # 资产相关组件（可选）
│       ├── AssetFilters.tsx
│       ├── AssetTableRow.tsx
│       ├── AssetStatusBadge.tsx
│       ├── AssetComplianceBadge.tsx
│       └── index.ts
├── pages/
│   └── assets/
│       ├── AssetListPage.tsx   # /assets
│       └── AssetDetailPage.tsx # /assets/:id
└── types/
    └── asset.ts                # 资产类型定义
```

### 3.2 路由配置

```typescript
// 资产模块
<Route path="/assets" element={<AssetListPage />} />
<Route path="/assets/:id" element={<AssetDetailPage />} />
```

### 3.3 导航结构

```
├── 首页           → /
├── DID 管理       → /did
├── 节点管理       → /nodes（按角色）
├── 联盟管理       → /federation（按角色）
├── 资产           → /assets     ← 新增
└── 设置           → /settings
```

- 侧栏新增「资产」入口，href `/assets`，对所有已登录用户可见（或按产品策略调整）。

---

## 4. 主流程

```mermaid
flowchart LR
    A[登录] --> B[连接钱包]
    B --> C[创建 DID]
    C --> D[浏览资产列表]
    D --> E{具备 ASSET_VIEW?}
    E -->|是| F[查看资产详情]
    E -->|否| G[仅看脱敏/引导创建 DID]
    F --> H{具备 ASSET_INVEST?}
    H -->|是| I[可点击投资]
    H -->|否| J[按钮置灰或文案引导 KYC]
```

| 步骤       | 说明                                           |
| ---------- | ---------------------------------------------- |
| 登录       | 使用 AuthLayout 下登录/注册                     |
| 连接钱包   | 使用 ConnectWalletPage，与 DID 绑定            |
| 创建 DID   | 使用 DIDCreatePage，获得初始能力 ASSET_VIEW 等 |
| 浏览资产   | 访问 /assets，列表可展示（无 ASSET_VIEW 时可脱敏） |
| 查看详情   | 有 ASSET_VIEW 时完整展示；无则脱敏或 PrerequisiteCard |
| 投资       | 有 ASSET_INVEST/ASSET_INVEST_ACCREDITED 时按钮可用 |

---

## 5. DID 能力与资产模块

| 能力                    | 列表页表现                 | 详情页表现                         |
| ----------------------- | -------------------------- | ---------------------------------- |
| 无 / 未登录             | 可展示列表（可脱敏）       | 脱敏或引导「请先登录/创建 DID」    |
| ASSET_VIEW              | 正常列表，可进入详情       | 完整展示基本信息、发行方、合规     |
| ASSET_INVEST            | 同上                       | 「投资」按钮可用（普通资产）       |
| ASSET_INVEST_ACCREDITED | 同上                       | 高净值/合格投资者资产可投资        |

详见 `04-did-capability-integration.md`。

---

## 6. UI 规范

### 6.1 复用组件

| 组件           | 用途               | 路径                    |
| -------------- | ------------------ | ----------------------- |
| Pagination     | 分页               | `components/ui/Pagination.tsx` |
| ErrorAlert     | 错误提示 + 重试     | `components/ui/ErrorAlert.tsx` |
| TableSkeleton  | 表格骨架屏         | `components/ui/Skeleton.tsx`   |
| CardSkeleton   | 卡片骨架屏         | `components/ui/Skeleton.tsx`   |
| LoadingSpinner | 加载中             | `components/ui/LoadingSpinner.tsx` |
| Card           | 信息卡片           | `components/ui/Card.tsx` |
| PrerequisiteGuard / PrerequisiteCard | 前置条件引导 | `components/did/PrerequisiteGuard.tsx` |

### 6.2 状态颜色（资产状态）

| 状态       | 颜色 | Tailwind Class                  |
| ---------- | ---- | ------------------------------- |
| ACTIVE     | 绿色 | `bg-green-100 text-green-800`   |
| PENDING    | 黄色 | `bg-yellow-100 text-yellow-800` |
| SUSPENDED  | 橙色 | `bg-orange-100 text-orange-800` |
| CLOSED     | 灰色 | `bg-gray-100 text-gray-800`     |

（具体状态枚举见 `01-types.md`。）

### 6.3 交互模式

| 操作类型     | 说明                           |
| ------------ | ------------------------------ |
| 列表行点击   | 跳转详情 `/assets/:id`         |
| 无能力时点击 | 引导登录/连接钱包/创建 DID     |
| 投资按钮     | 无 ASSET_INVEST 时置灰或引导 KYC |

---

## 7. API 契约（与后端约定）

- **列表**: `GET /api/v1/assets`，查询参数：`page`、`pageSize`、`status`、`type`、`issuer`、`search`；响应：`PaginatedResponse<AssetListItem>`（与现有 `data` + `pagination` 结构一致）。
- **详情**: `GET /api/v1/assets/:id`，响应：`AssetDetail`。
- **发行方资产清单 (Manifest)**: `GET /api/v1/nodes/:did/manifest` 或 `GET /api/v1/ledger/manifest?issuer=:did`，响应：`IssuerAssetManifest`（清单元数据 + 条目列表 path/sha256/size）。协议背景：轻节点通过 `POST /natp/v1/ledger/anchor_asset` 提交资产库清单指纹，前端按发行方 DID 查询其最新/历史 manifest 用于公示与核对。
- **背书（可选）**: 协议 `GET /assets/{uri}/endorsements`，详情页「合规/背书」区块可后续对接。

若后端未就绪，前端使用 Mock 数据（`api/assets.ts` 内 mockDelay + 假数据）先行实现。

---

## 8. 实现阶段

| 阶段    | 内容                                   | 优先级 |
| ------- | -------------------------------------- | ------ |
| Phase 1 | 类型定义（asset.ts）、API 层（assets.ts）、Mock | P0     |
| Phase 2 | 资产列表页：分页、筛选、空状态、骨架屏 | P0     |
| Phase 3 | 资产详情页：基本信息、发行方、合规状态 | P0     |
| Phase 4 | DID 能力联动：ASSET_VIEW 脱敏、ASSET_INVEST 按钮与文案 | P0     |
| Phase 5 | 发行方资产清单 Manifest（发行方资产清单页 /assets/issuer/:did，入口在资产详情页发行方区块） | P1     |
| Phase 6 | 背书列表（可选）、投资流程占位（可选） | P1     |
