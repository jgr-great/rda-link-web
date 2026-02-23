# 资产模块 - 资产详情

**页面路径**: `/assets/:id`  
**页面组件**: `src/pages/assets/AssetDetailPage.tsx`

---

## 1. 功能说明

- 展示单个资产的完整信息：基本信息、发行方、合规状态。
- 与 DID 能力联动：无 ASSET_VIEW 时只读/脱敏或展示前置条件引导；有 ASSET_VIEW 时完整展示；根据 ASSET_INVEST / ASSET_INVEST_ACCREDITED 控制「投资」按钮可用性与文案。
- 可选：预留「背书列表」区块，对接协议 `GET /assets/{uri}/endorsements`。

---

## 2. 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│ ← 返回列表    资产名称                                            │
│               [债券] [在售] [已合规]                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                  │
│ ┌─────────────────────────────┐ ┌─────────────────────────────┐ │
│ │ 基本信息                     │ │ 发行方                       │ │
│ │                             │ │                             │ │
│ │ 资产名称: xxx                │ │ 机构名称: 上海律盟律师事务所  │ │
│ │ 资产类型: 债券                │ │ DID: did:natp:node:...      │ │
│ │ 状态: 在售                    │ │ 管辖: 上海市                 │ │
│ │ 合规状态: 已合规              │ │ [查看节点详情]（可选）       │ │
│ │ 简介: ...                     │ │                             │ │
│ │ 创建时间: ...                 │ │                             │ │
│ └─────────────────────────────┘ └─────────────────────────────┘ │
│                                                                  │
│ ┌─────────────────────────────┐                                  │
│ │ 合规与背书（可选）           │                                  │
│ │                             │                                  │
│ │ 合规说明: ...                │                                  │
│ │ [背书列表] 入口               │                                  │
│ └─────────────────────────────┘                                  │
│                                                                  │
├─────────────────────────────────────────────────────────────────┤
│ [查看详情]（无 ASSET_VIEW 时引导）  [投资]（按能力控制）          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 3. 需求细化

### 3.1 基本信息卡片

| 字段     | 说明           | 格式/展示           |
| -------- | -------------- | ------------------- |
| 资产名称 | name          | 文本                |
| 资产类型 | type          | ASSET_TYPE_CONFIG 标签 |
| 状态     | status        | ASSET_STATUS_CONFIG 标签 |
| 合规状态 | complianceStatus | COMPLIANCE_STATUS_CONFIG 标签 |
| 简介     | summary       | 文本，可折叠        |
| 详细描述 | description   | 富文本或纯文本      |
| 是否仅限合格投资者 | accreditedOnly | 是/否 或标签 |
| 创建时间 | createdAt     | YYYY-MM-DD HH:mm    |
| 更新时间 | updatedAt     | YYYY-MM-DD HH:mm    |

### 3.2 发行方卡片

| 字段     | 说明           | 格式/展示           |
| -------- | -------------- | ------------------- |
| 机构名称 | issuer.name   | 文本                |
| DID      | issuer.did    | 可复制或链接到 DID 解析/节点详情 |
| 管辖区域 | issuer.jurisdiction | 文本        |

- 若详情接口未返回 issuer 对象，可用 issuerDid 展示，并可提供「解析 DID」链接。

### 3.3 合规状态与背书

| 内容       | 说明                                           |
| ---------- | ---------------------------------------------- |
| 合规说明   | AssetDetail.complianceNote 文本展示             |
| 背书列表   | 可选：按钮或链接「查看背书」，跳转或弹窗对接 GET /assets/{uri}/endorsements |

### 3.4 操作区

| 操作       | 条件               | 行为/文案                               |
| ---------- | ------------------ | --------------------------------------- |
| 返回列表   | 始终               | 链接或按钮 → `/assets`                  |
| 查看详情   | 无 ASSET_VIEW      | 显示 PrerequisiteCard「请先创建 DID 以查看详情」或脱敏内容 |
| 投资       | 有 ASSET_VIEW      | 见下文「投资按钮」                      |

**投资按钮**（详见 04-did-capability-integration.md）：

- 无 ASSET_INVEST：按钮禁用或次要按钮，文案「完成 KYC 后可投资」。
- 有 ASSET_INVEST：普通资产可用；若资产 accreditedOnly 或 requiredKycLevel 为 ACCREDITED，则需 ASSET_INVEST_ACCREDITED 才可用，否则禁用并文案「该资产仅限合格投资者」。

---

## 4. 数据流程

### 4.1 页面加载流程

```mermaid
flowchart TD
    A[进入 /assets/:id] --> B[解析 id]
    B --> C[可选: 检查 ASSET_VIEW]
    C --> D[请求 assetsApi.getDetail(id)]
    D --> E{成功?}
    E -->|是| F[有 ASSET_VIEW?]
    F -->|是| G[完整渲染]
    F -->|否| H[脱敏或 PrerequisiteCard]
    E -->|否| I[404 或 ErrorAlert]
```

### 4.2 时序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as AssetDetailPage
    participant API as assetsApi
    participant B as Backend

    U->>P: 访问 /assets/:id
    P->>P: useParams().id
    P->>API: getDetail(id)
    API->>B: GET /api/v1/assets/:id
    B->>API: AssetDetail
    API->>P: 返回详情
    P->>P: useHasCapability(ASSET_VIEW) 等
    P->>U: 渲染（完整/脱敏/引导）
```

### 4.3 无 ASSET_VIEW 时的展示策略

| 策略     | 说明                                                     |
| -------- | -------------------------------------------------------- |
| 方案 A   | 整页替换为 PrerequisiteCard：「请先创建 DID 以查看资产详情」+ 按钮「创建 DID」→ /did/create |
| 方案 B   | 仅展示脱敏信息：名称、类型、状态、合规状态可见；发行方、简介、描述等用 *** 或「登录后可见」 |

- 推荐方案 A，与现有 PrerequisiteGuard 一致，体验统一。

---

## 5. API 调用

### 5.1 获取详情

```typescript
// GET /api/v1/assets/:id
assetsApi.getDetail(id: string): Promise<AssetDetail>
```

- 404 时：展示「资产不存在」或跳转 404 页。

### 5.2 获取背书（可选，后续）

```typescript
// GET /assets/{uri}/endorsements 或 /api/v1/assets/:id/endorsements
// 协议见 rda-link/protocol/extensions/ext-attestation.md
```

---

## 6. 状态管理（组件内 state）

```typescript
const { id } = useParams<{ id: string }>();
const [asset, setAsset] = useState<AssetDetail | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

const hasAssetView = useHasCapability("ASSET_VIEW");
const hasAssetInvest = useHasCapability("ASSET_INVEST");
const hasAccredited = useHasCapability("ASSET_INVEST_ACCREDITED");
```

- 根据 hasAssetView 决定展示完整内容或 PrerequisiteCard/脱敏；根据 hasAssetInvest、hasAccredited 与 asset.accreditedOnly/requiredKycLevel 决定「投资」按钮。

---

## 7. 组件拆分

| 组件               | 说明           | 路径 |
| ------------------ | -------------- | ---- |
| AssetDetailPage    | 页面容器       | `pages/assets/AssetDetailPage.tsx` |
| AssetBasicInfoCard | 基本信息卡片   | 可内联或 `components/assets/AssetBasicInfoCard.tsx` |
| AssetIssuerCard    | 发行方卡片     | 同上 |
| AssetComplianceCard| 合规/背书区块  | 同上 |

- 首版可在页面内直接写卡片结构，后续再抽组件。

---

## 8. 加载与错误

| 场景     | 行为                                       |
| -------- | ------------------------------------------ |
| 加载中   | 使用 LoadingSpinner 或 CardSkeleton 占位   |
| 404/错误 | ErrorAlert 或单独「资产不存在」+ 返回列表  |
