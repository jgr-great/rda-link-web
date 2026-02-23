# 资产模块 - 发行方资产清单 (Manifest)

**版本**: 2.0.0  
**更新日期**: 2026-01-30  
**页面路径**: `/assets/issuer/:did`  
**页面组件**: `src/pages/assets/IssuerManifestPage.tsx`

---

## 1. 设计目标

根据 rda-link 协议，发行方资产清单 (Manifest) 的核心价值是：

| 目标 | 说明 |
|------|------|
| **透明公示** | 公示发行方的资产底库状态，让投资者/监管方可验证 |
| **防止篡改** | 任何文件变动都会改变 Merkle Root，链上锚定后不可篡改 |
| **可验证性** | 每个文件都有 Merkle Proof，可独立验证存在于清单中 |
| **增量追溯** | 通过 prevRootCID 可追溯历史版本，对比变更 |

Manifest 与「业务资产列表」的区别：
- **业务资产**（`/assets`）：面向投资者的可投资产品目录（债券、基金等）
- **Manifest**：发行方**技术侧**的资源清单（合同、法律文件等），用于透明与审计

---

## 2. 页面布局

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 资产 / 发行方资产清单                               [返回资产列表] [刷新]   │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 发行方信息                                                               │ │
│ │                                                                          │ │
│ │   🏛️  上海律盟律师事务所                               [查看节点详情]   │ │
│ │       Law Alliance Shanghai                                              │ │
│ │       did:natp:node:law-alliance-shanghai                                │ │
│ │       管辖区域：上海市                                                   │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 链上锚定状态                                                 [验证]     │ │
│ │                                                                          │ │
│ │   ╔══════════════════════════════════════════════════════════════════╗  │ │
│ │   ║  🔗 已锚定到 PoA 链                                               ║  │ │
│ │   ║                                                                   ║  │ │
│ │   ║  Manifest Root (CID)                                              ║  │ │
│ │   ║  bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3okuez...            ║  │ │
│ │   ║                                                          [复制]   ║  │ │
│ │   ║                                                                   ║  │ │
│ │   ║  区块 #12345      锚定时间 2025-01-15 10:05:00                    ║  │ │
│ │   ║  交易哈希 0xabc...def                                     [查看]  ║  │ │
│ │   ╚══════════════════════════════════════════════════════════════════╝  │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐ ┌──────────┐ │
│ │  📁 资源总数      │ │  📄 文件数       │ │  📂 目录数        │ │ 💾 总大小 │ │
│ │      42          │ │      38          │ │       4          │ │  156 MB  │ │
│ └──────────────────┘ └──────────────────┘ └──────────────────┘ └──────────┘ │
│                                                                              │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 文件类型分布                                                             │ │
│ │                                                                          │ │
│ │  ████████████████████████░░░░  PDF 文档    28 (74%)                     │ │
│ │  ██████░░░░░░░░░░░░░░░░░░░░░░  图片         6 (16%)                     │ │
│ │  ██░░░░░░░░░░░░░░░░░░░░░░░░░░  其他         4 (10%)                     │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 资源条目列表                                          [搜索________]   │ │
│ │                                                                          │ │
│ │  [全部] [合同] [报告] [证明] [其他]                    显示: 目录 / 平铺 │ │
│ │                                                                          │ │
│ │ ┌─────────────────────────────────────────────────────────────────────┐ │ │
│ │ │ 📁 /contracts/                                              4 文件  │ │ │
│ │ │   ├── 📄 rwa-bond-001.pdf    CID: bafybei...   1.2 MB   ✓ 已关联   │ │ │
│ │ │   ├── 📄 rwa-bond-002.pdf    CID: bafybei...   980 KB              │ │ │
│ │ │   ├── 📄 legal-opinion.pdf   CID: bafybei...   2.1 MB   ✓ 已背书   │ │ │
│ │ │   └── 📄 agreement.pdf       CID: bafybei...   560 KB              │ │ │
│ │ ├─────────────────────────────────────────────────────────────────────┤ │ │
│ │ │ 📁 /reports/                                               2 文件  │ │ │
│ │ │   ├── 📄 audit-2024-q1.pdf   CID: bafybei...   3.5 MB   ✓ 已背书   │ │ │
│ │ │   └── 📄 valuation.pdf       CID: bafybei...   1.8 MB   ✓ 已背书   │ │ │
│ │ └─────────────────────────────────────────────────────────────────────┘ │ │
│ │                                                                          │ │
│ │ 共 42 条记录 (第 1 页，共 3 页)              [上一页] 1 2 3 [下一页]    │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
│ ┌─────────────────────────────────────────────────────────────────────────┐ │
│ │ 历史版本                                                     [展开全部] │ │
│ │                                                                          │ │
│ │  ● 当前版本  2025-01-15 10:00  Root: bafybei...  38 文件  +2 变更      │ │
│ │  ○ 上一版本  2025-01-14 10:00  Root: bafybei...  36 文件               │ │
│ │  ○ ...更早   2025-01-13 10:00  Root: bafybei...  35 文件               │ │
│ └─────────────────────────────────────────────────────────────────────────┘ │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. 需求细化

### 3.1 发行方信息卡片

| 字段 | 说明 |
|------|------|
| 机构图标 | 默认 🏛️ 或机构 logo（若有） |
| 机构名称 | 中文名 + 英文名 |
| 机构 DID | 完整 DID，可复制 |
| 管辖区域 | 若有 |
| 快捷入口 | 「查看节点详情」→ `/nodes/:did` |

### 3.2 链上锚定状态卡片（核心）

这是体现「透明公示、不可篡改」价值的核心区块。

| 字段 | 说明 |
|------|------|
| 锚定状态 | pending（待锚定，黄色）/ confirmed（已锚定，绿色）/ failed（锚定失败，红色） |
| Manifest Root (CID) | 完整 CID，可复制，是 Merkle DAG 的根哈希 |
| 区块号 | PoA 链区块高度 |
| 锚定时间 | 链上确认时间 |
| 交易哈希 | 锚定交易哈希，可跳转区块链浏览器（若有） |
| 提交时间 | 节点提交清单的时间 |
| 验证按钮 | 可选：跳转验证工具或弹窗验证 |

**设计要点**：
- 使用卡片边框或背景色强调「已锚定」状态（如绿色边框）
- CID 使用等宽字体，突出技术属性
- 提供复制按钮

### 3.3 统计摘要卡片

| 统计项 | 说明 |
|--------|------|
| 资源总数 | totalFiles + totalDirs |
| 文件数 | totalFiles |
| 目录数 | totalDirs |
| 总大小 | totalSize，格式化为 KB/MB/GB |

**文件类型分布**（可选）：
- 按后缀名分组：.pdf、.jpg/.png、.doc、其他
- 使用进度条或饼图可视化

### 3.4 资源条目列表

#### 3.4.1 展示模式

| 模式 | 说明 |
|------|------|
| 目录模式（默认） | 按目录结构展示，可展开/折叠 |
| 平铺模式 | 扁平列表，按路径排序 |

#### 3.4.2 条目字段

| 字段 | 说明 |
|------|------|
| 图标 | 📁 目录 / 📄 文件（或按类型区分：PDF、图片等） |
| 路径 | 相对路径 |
| CID | 文件/目录的 CID，可截断展示，hover 或点击显示完整 |
| 大小 | 格式化大小 |
| 关联状态 | ✓ 已关联（关联到业务资产）/ ✓ 已背书（有专家背书）/ 无标记 |
| 操作 | 点击行可展开详情（CID、元数据、关联资产链接、背书链接等） |

#### 3.4.3 筛选与搜索

| 功能 | 说明 |
|------|------|
| 分类筛选 | 按目录或文件类型：全部、合同、报告、证明、其他 |
| 关键词搜索 | 按路径名或 CID 搜索 |
| 分页 | 每页 20 条，使用 Pagination |

#### 3.4.4 DID 能力联动

| 能力 | 表现 |
|------|------|
| 无 ASSET_VIEW | 只展示统计摘要（文件数、目录数、总大小）和锚定状态；条目列表显示「创建 DID 后可查看完整资源列表」 |
| 有 ASSET_VIEW | 完整展示条目列表 |

### 3.5 历史版本卡片

| 字段 | 说明 |
|------|------|
| 版本时间线 | 按提交时间倒序展示 |
| 每条记录 | 提交时间、Root CID（截断）、文件数、变更数（相比上一版本） |
| 当前版本 | 突出显示 |
| 操作 | 点击可切换查看历史版本的条目列表；可选：对比两个版本的差异 |

---

## 4. 数据结构扩展

### 4.1 扩展 IssuerAssetManifest

```typescript
export interface IssuerAssetManifest {
  // 基础字段
  issuerDid: string
  issuerName?: string
  manifestId: string
  
  // Merkle Root (核心)
  manifestRoot: string  // CID 格式，如 bafybei...
  rootHash?: string     // SHA256 哈希（链上存储的紧凑格式）
  
  // 锚定信息
  anchorStatus: 'pending' | 'confirmed' | 'failed'
  blockNumber?: number
  anchoredAt?: string
  txHash?: string       // 链上交易哈希
  submittedAt: string
  
  // 上一版本（用于增量对比）
  prevManifestRoot?: string
  
  // 统计摘要
  summary: ManifestSummary
  
  // 条目列表
  entries: ManifestEntry[]
  totalEntries: number
  
  // 签名
  signature?: string
}

export interface ManifestSummary {
  totalFiles: number
  totalDirs: number
  totalSize: number  // 字节
  fileTypeStats?: FileTypeStat[]  // 按类型统计
}

export interface FileTypeStat {
  type: string   // 'pdf', 'image', 'doc', 'other'
  count: number
  size: number
}

export interface ManifestEntry {
  path: string
  cid: string           // IPFS 兼容 CID
  type: 'file' | 'directory'
  size: number
  sha256?: string       // 文件哈希
  assetId?: string      // 关联的业务资产 ID
  hasEndorsement?: boolean  // 是否有专家背书
  metadata?: Record<string, string>
}
```

### 4.2 历史 Manifest 列表

```typescript
export interface ManifestHistoryItem {
  manifestId: string
  manifestRoot: string
  submittedAt: string
  anchoredAt?: string
  anchorStatus: 'pending' | 'confirmed' | 'failed'
  summary: ManifestSummary
  changeCount?: number  // 相比上一版本的变更数
}
```

---

## 5. API 契约

### 5.1 获取发行方最新 Manifest（扩展）

```typescript
// GET /api/v1/nodes/:did/manifest
assetsApi.getManifestByIssuer(issuerDid: string): Promise<IssuerAssetManifest | null>
```

### 5.2 获取发行方 Manifest 历史

```typescript
// GET /api/v1/nodes/:did/manifests?limit=10&offset=0
assetsApi.getManifestHistory(
  issuerDid: string, 
  params?: { limit?: number; offset?: number }
): Promise<PaginatedResponse<ManifestHistoryItem>>
```

### 5.3 获取指定 Manifest 详情

```typescript
// GET /api/v1/manifests/:manifestId
assetsApi.getManifestById(manifestId: string): Promise<IssuerAssetManifest>
```

---

## 6. 组件拆分

| 组件 | 说明 | 路径 |
|------|------|------|
| IssuerManifestPage | 页面容器 | `pages/assets/IssuerManifestPage.tsx` |
| IssuerInfoCard | 发行方信息卡片 | `components/assets/IssuerInfoCard.tsx` |
| ManifestAnchorCard | 链上锚定状态卡片 | `components/assets/ManifestAnchorCard.tsx` |
| ManifestStatsCard | 统计摘要卡片 | `components/assets/ManifestStatsCard.tsx` |
| ManifestEntryList | 资源条目列表 | `components/assets/ManifestEntryList.tsx` |
| ManifestHistoryCard | 历史版本卡片 | `components/assets/ManifestHistoryCard.tsx` |
| FileTypeChart | 文件类型分布图 | `components/assets/FileTypeChart.tsx`（可选） |

---

## 7. 实现阶段

| 阶段 | 内容 | 优先级 |
|------|------|--------|
| P1.1 | 扩展类型定义 + Mock 数据（含 summary、fileTypeStats、txHash 等） | P0 |
| P1.2 | 重构 IssuerManifestPage：发行方信息卡片、链上锚定状态卡片、统计摘要卡片 | P0 |
| P1.3 | 资源条目列表：目录/平铺模式、搜索筛选、分页 | P0 |
| P2.1 | 历史版本卡片（若后端支持） | P1 |
| P2.2 | 文件类型分布可视化 | P1 |
| P2.3 | 条目与业务资产/背书的关联展示 | P1 |
| P3   | 验证工具、差异对比 | P2 |

---

## 8. 与资产详情页的入口

资产详情页（`/assets/:id`）的「发行方」卡片中提供链接：

```
[查看该发行方资产清单] → /assets/issuer/:issuerDid
```

该链接指向本页面。
