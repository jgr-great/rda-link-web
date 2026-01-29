# DID 管理需求文档

**版本**: 1.1.0  
**优先级**: Phase 1 (基础模块)  
**最后更新**: 2026-01-28

---

## 1. 功能概述

DID (Decentralized Identifier) 是 NATP 协议的身份基础。系统采用**渐进式身份认证**策略，降低用户入门门槛：

### 1.1 身份层级

```
┌─────────────────────────────────────────────────────────────────┐
│                      渐进式身份认证                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   Level 0          Level 1           Level 2          Level 3  │
│   ┌──────┐        ┌──────┐          ┌──────┐        ┌──────┐   │
│   │ Web2 │  ───▶  │ 钱包 │   ───▶   │ DID  │  ───▶  │ KYC  │   │
│   │ 登录 │        │ 连接 │          │ 创建 │        │ 认证 │   │
│   └──────┘        └──────┘          └──────┘        └──────┘   │
│      │               │                 │               │        │
│   只读权限        地址绑定          完整身份        高级权限     │
│   浏览内容        准备创建DID       参与交互        投资/审计    │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 权限对照表

| 身份层级                | 登录方式        | 权限范围                           |
| ----------------------- | --------------- | ---------------------------------- |
| **Level 0: Web2 用户**  | 邮箱/手机/OAuth | 只读：浏览资产列表、查看公开信息   |
| **Level 1: 钱包已连接** | MetaMask 等     | 只读 + 准备创建 DID                |
| **Level 2: DID 已创建** | 钱包签名        | 基础权限：查看详情、收藏           |
| **Level 3: DID + 能力** | DID + 按需升级  | 按能力解锁：申请访问、投资、评审等 |

### 1.3 DID 能力渐进模型

DID 创建后默认只有基础能力，用户根据需求逐步解锁更多能力：

```
┌─────────────────────────────────────────────────────────────────┐
│                      DID 能力渐进升级                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│   基础 DID           +KYC认证           +资质认证               │
│   ┌──────┐          ┌──────┐           ┌──────┐                │
│   │ 创建 │   ───▶   │ 认证 │   ───▶    │ 专业 │                │
│   │ DID  │          │ 身份 │           │ 资质 │                │
│   └──────┘          └──────┘           └──────┘                │
│      │                 │                  │                     │
│   TICKET_REQUEST    +ASSET_VIEW        +AUDIT_ATTEST           │
│   (申请访问)         +ASSET_INVEST      +ASSET_ISSUE            │
│                      (查看+投资)         (评审+发行)             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 1.4 DID 能力定义

| 能力                      | 说明             | 获取条件            |
| ------------------------- | ---------------- | ------------------- |
| `TICKET_REQUEST`          | 申请访问 Ticket  | 创建 DID 即有       |
| `ASSET_VIEW`              | 查看授权资产详情 | 创建 DID 即有       |
| `ASSET_INVEST`            | 投资 RWA 资产    | KYC Basic 认证      |
| `ASSET_INVEST_ACCREDITED` | 投资高净值资产   | KYC Accredited 认证 |
| `AUDIT_ATTEST`            | 签发审计证明     | 专家资质认证        |
| `ASSET_ISSUE`             | 发行资产         | 机构 KYB 认证       |
| `ASSET_HOST`              | 托管资产文件     | 机构节点注册        |

### 1.1 DID 格式

```
did:natp:{namespace}:{identifier}
```

| 命名空间 | 格式              | 使用者                     | 示例                          |
| -------- | ----------------- | -------------------------- | ----------------------------- |
| `main`   | `did:natp:main:*` | 联盟成员（Trust Anchor）   | `did:natp:main:east-1`        |
| `node`   | `did:natp:node:*` | 机构节点（Data Sovereign） | `did:natp:node:law-firm-sh`   |
| `user`   | `did:natp:user:*` | 普通用户、专家             | `did:natp:user:3FZbgi29cpjq2` |

### 1.2 DID 生成方式

| 方式             | 适用对象 | 说明                                |
| ---------------- | -------- | ----------------------------------- |
| **公钥派生**     | 用户     | `Base58(SHA256(PublicKey)[0:20])`   |
| **人类可读别名** | 机构     | 需 PoA 审批，如 `law-firm-shanghai` |

---

## 2. 用户角色与权限

| 角色                    | 身份层级要求             | 可执行操作                           |
| ----------------------- | ------------------------ | ------------------------------------ |
| **游客**                | Level 0 (Web2)           | 浏览公开信息、查看资产列表（只读）   |
| **普通用户**            | Level 2 (DID)            | 创建/更新/停用自己的 DID、申请权限   |
| **认证用户**            | Level 3 (KYC)            | 投资 RWA 资产、参与交易              |
| **专家**                | Level 3 (KYC) + 资质     | 评审资产、签发证明                   |
| **机构管理员**          | Level 2 (DID) + 机构绑定 | 管理本机构 DID 和资产                |
| **Trust Anchor 管理员** | Level 2 + 管理员权限     | 查看所有 DID、停用任意 DID、分配别名 |

---

## 3. 功能模块

### 3.1 Web2 登录（Level 0）

**目的**: 降低入门门槛，让用户无需钱包即可浏览系统。

#### 3.1.1 登录方式

| 方式         | 说明         | 优先级 |
| ------------ | ------------ | ------ |
| 邮箱 + 密码  | 传统注册登录 | P0     |
| 邮箱验证码   | 免密码登录   | P0     |
| 手机验证码   | 短信登录     | P1     |
| Google OAuth | 第三方登录   | P1     |
| GitHub OAuth | 第三方登录   | P2     |

#### 3.1.2 注册流程

```
1. 输入邮箱
2. 发送验证码
3. 输入验证码
4. 设置密码（可选）
5. 注册成功 → 进入系统（只读模式）
```

#### 3.1.3 只读模式 UI

- 顶部横幅提示：「连接钱包以解锁完整功能」
- 操作按钮置灰 + Tooltip：「需要连接钱包」
- 引导卡片：介绍 DID 的好处和创建流程

---

### 3.2 钱包连接（Level 1）

**目的**: 获取用户钱包地址，为创建 DID 做准备。

#### 3.2.1 支持的钱包

| 钱包            | 优先级 | 说明               |
| --------------- | ------ | ------------------ |
| MetaMask        | P0     | 最主流的浏览器钱包 |
| WalletConnect   | P1     | 支持移动端钱包     |
| Coinbase Wallet | P2     | Coinbase 生态      |
| OKX Wallet      | P2     | 国内用户           |

#### 3.2.2 连接流程

```
1. 点击「连接钱包」按钮
2. 选择钱包类型
3. 钱包弹窗请求授权
4. 用户确认连接
5. 获取钱包地址
6. 检查该地址是否已有 DID
   ├─ 有 → 自动关联，进入 Level 2
   └─ 无 → 提示创建 DID
```

#### 3.2.3 钱包状态展示

| 状态     | UI 展示                             |
| -------- | ----------------------------------- |
| 未连接   | 「连接钱包」按钮                    |
| 已连接   | 地址缩写 `0x1234...abcd` + 钱包图标 |
| 网络错误 | 红色提示「请切换到正确网络」        |

#### 3.2.4 地址与账户绑定

- Web2 账户可绑定多个钱包地址
- 每个钱包地址只能绑定一个 Web2 账户
- 解绑需要钱包签名确认

---

### 3.3 DID 创建（Level 1 → Level 2）

**前置条件**: 已连接钱包（Level 1）

**设计原则**: 最小化创建，按需升级

#### 3.3.1 创建最小 DID

初始创建的 DID 只包含：

- 一个认证密钥 (`#key-auth`)
- 基础能力 (`TICKET_REQUEST`, `ASSET_VIEW`)
- 绑定的钱包地址

```typescript
// 初始 DID Document (最小化)
{
  id: "did:natp:user:xxx",
  verificationMethod: [{ id: "#key-auth", ... }],
  authentication: ["#key-auth"],
  natp: {
    role: "INVESTOR",
    capabilities: ["TICKET_REQUEST", "ASSET_VIEW"],
    kycStatus: "NONE",
    walletAddress: "0x..."
  }
}
```

#### 3.3.2 创建模式

系统支持两种 DID 创建模式：

| 模式                    | 适用场景      | 优点                         | 缺点           |
| ----------------------- | ------------- | ---------------------------- | -------------- |
| **钱包派生模式** (默认) | 普通用户      | 无需管理额外私钥，钱包即身份 | 依赖钱包安全   |
| **独立密钥模式** (高级) | 专业用户/机构 | 独立于钱包，可多密钥管理     | 需自行备份私钥 |

##### 钱包派生模式（推荐）

**原理**: 使用钱包签名创建 DID，后端从签名中恢复公钥作为 DID 的验证方法。

```
┌─────────────────────────────────────────────────────────────────┐
│  1. 用户连接钱包                                                  │
│     └─ 获取钱包地址                                               │
│                              ↓                                    │
│  2. 显示 DID 预览                                                 │
│     └─ 基于钱包地址生成预览标识符                                   │
│                              ↓                                    │
│  3. 用户确认并签名                                                │
│     └─ 钱包签名授权消息（不发起链上交易）                           │
│                              ↓                                    │
│  4. 后端处理                                                      │
│     ├─ 从签名恢复公钥                                             │
│     ├─ 生成 DID 标识符                                            │
│     └─ 创建 DID Document                                         │
│                              ↓                                    │
│  5. 链上注册                                                      │
│     └─ 后端调用 DIDRegistry.register()                           │
└─────────────────────────────────────────────────────────────────┘
```

**优势**:

- 用户无需管理额外私钥，降低使用门槛
- 钱包私钥安全由钱包应用保障
- 后续操作都使用钱包签名，体验一致

##### 独立密钥模式（高级）

适用于需要独立密钥管理的场景，如：

- 机构 DID 需要多人共管
- 需要与钱包解耦的身份
- 需要密钥轮换的高安全场景

使用 `/did/tools/keygen` 工具生成独立密钥对。

#### 3.3.3 用户创建流程（钱包派生模式）

**页面路径**: `/did/create`

**交互流程**:

1. 检查前置条件（已登录、已连接钱包）
2. 显示 DID 预览和说明
3. 用户点击「开始创建」
4. 显示确认信息和签名说明
5. 用户点击「确认并签名」
6. 钱包弹出签名请求
7. 用户在钱包中确认
8. 显示创建成功，引导查看详情或升级能力

**签名消息格式**（统一规范）:

```
I authorize the creation of a new DID

Action: DID_CREATE
Wallet: 0x1234...abcd
Timestamp: 1234567890
Nonce: abc123

Preview DID: did:natp:user:xxx
Initial Role: INVESTOR
```

#### 3.3.4 机构 DID 创建

机构创建 DID 需要额外的 KYB 审核流程，将在节点管理模块中实现。此处仅支持用户类型 DID 的自助创建。

---

### 3.4 DID 能力升级

**页面路径**: `/did/upgrade` 或嵌入用户中心

**目的**: 根据用户需求，逐步解锁 DID 能力

#### 3.4.1 能力升级路径

```
┌─────────────────────────────────────────────────────────────────┐
│                         能力升级中心                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────┐   ┌─────────────────┐   ┌───────────────┐ │
│  │ 🟢 基础能力      │   │ 🔒 投资能力      │   │ 🔒 专家能力    │ │
│  │                 │   │                 │   │               │ │
│  │ ✓ 申请访问      │   │ • 投资RWA资产   │   │ • 签发证明    │ │
│  │ ✓ 查看资产      │   │ • 参与交易      │   │ • 评审资产    │ │
│  │                 │   │                 │   │               │ │
│  │ [已解锁]        │   │ [完成KYC解锁]   │   │ [资质认证解锁] │ │
│  └─────────────────┘   └─────────────────┘   └───────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.4.2 KYC 认证流程

**触发**: 用户尝试投资时提示，或主动进入升级中心

**KYC 等级**:

| 等级         | 要求              | 解锁能力        |
| ------------ | ----------------- | --------------- |
| `BASIC`      | 手机号验证        | 小额投资        |
| `STANDARD`   | 身份证 + 人脸识别 | 普通 RWA 投资   |
| `ACCREDITED` | 收入/资产证明     | 高净值 RWA 投资 |

**流程**:

```
1. 选择 KYC 等级
2. 跳转第三方 KYC 服务（或内置流程）
3. 完成认证
4. 回调更新 DID Document
   ├─ natp.kycStatus = "VERIFIED"
   ├─ natp.kycLevel = "STANDARD"
   └─ natp.capabilities += ["ASSET_INVEST"]
5. 显示升级成功
```

#### 3.4.3 专家资质认证

**适用对象**: 律师、会计师、评估师等专业人士

**流程**:

```
1. 填写资质信息
   ├─ 专业类型（法律/财务/技术）
   ├─ 执业证书编号
   └─ 上传证书照片
2. 提交审核
3. PoA 委员会审核（或自动验证）
4. 通过后更新 DID
   ├─ natp.role = "EXPERT"
   ├─ natp.expertType = "LEGAL"
   └─ natp.capabilities += ["AUDIT_ATTEST"]
5. 显示升级成功
```

#### 3.4.4 能力升级 UI

**当前能力展示**:

| 能力     | 状态      | 操作           |
| -------- | --------- | -------------- |
| 申请访问 | ✅ 已解锁 | -              |
| 查看资产 | ✅ 已解锁 | -              |
| 投资资产 | 🔒 未解锁 | [完成 KYC]     |
| 签发证明 | 🔒 未解锁 | [申请专家资质] |

**触发场景**:

- 用户主动进入「能力升级」页面
- 用户尝试执行无权限操作时弹窗引导
- 资产详情页显示「需要 XX 能力」提示

---

### 3.5 DID 列表

**页面路径**: `/did`

**角色**: Trust Anchor 管理员

#### 3.2.1 列表展示

| 字段         | 说明               | 示例                        |
| ------------ | ------------------ | --------------------------- |
| DID          | 完整标识符         | did:natp:user:3FZbgi29...   |
| 命名空间     | main / node / user | user                        |
| 角色         | NATP 角色          | INVESTOR / ISSUER / AUDITOR |
| 状态         | 活跃/已停用        | 🟢 活跃                     |
| KYB/KYC 状态 | 验证状态           | 已验证 / 待验证 / 未验证    |
| 创建时间     | 注册时间           | 2025-01-15 10:00            |
| 更新时间     | 最后更新           | 2025-01-20 15:30            |

#### 3.2.2 筛选条件

| 筛选项   | 类型 | 选项                                  |
| -------- | ---- | ------------------------------------- |
| 命名空间 | 多选 | main / node / user                    |
| 状态     | 单选 | 全部 / 活跃 / 已停用                  |
| 角色     | 多选 | MAIN / ISSUER / AUDITOR / INVESTOR 等 |
| 搜索     | 文本 | 按 DID / 别名搜索                     |

#### 3.2.3 排序

- 创建时间（默认，降序）
- 更新时间
- DID 标识符

---

### 3.6 DID 详情

**页面路径**: `/did/:did`

#### 3.3.1 基本信息

| 字段     | 说明                 |
| -------- | -------------------- |
| DID      | 完整标识符（可复制） |
| 命名空间 | main / node / user   |
| 标识符   | 最后一段             |
| 状态     | 活跃 / 已停用        |
| 创建时间 | ISO 时间戳           |
| 更新时间 | ISO 时间戳           |
| 版本     | 当前版本号           |

#### 3.3.2 控制者 (Controller)

| 字段       | 说明                           |
| ---------- | ------------------------------ |
| 控制者列表 | 可管理此 DID 的其他 DID        |
| 控制模式   | 自我控制 / 委托控制 / 多签控制 |

#### 3.3.3 验证方法 (Verification Methods)

表格展示所有公钥：

| 字段 | 说明                            |
| ---- | ------------------------------- |
| ID   | 密钥片段标识，如 `#key-auth`    |
| 类型 | EcdsaSecp256k1 / JsonWebKey2020 |
| 用途 | 认证 / 签名 / 密钥协商          |
| 公钥 | JWK 格式（可展开查看）          |

#### 3.3.4 认证关系 (Authentication)

列出可用于身份认证的密钥 ID 列表。

#### 3.3.5 声明方法 (Assertion Method)

列出可用于签发声明的密钥 ID 列表。

#### 3.3.6 服务端点 (Services)

| 字段 | 说明                                     |
| ---- | ---------------------------------------- |
| ID   | 服务片段标识，如 `#sidecar`              |
| 类型 | NatpSidecar / NatpConsole / NatpAuditApi |
| 端点 | 内部地址 / 外部地址                      |

#### 3.3.7 NATP 扩展信息

| 字段         | 说明                                  |
| ------------ | ------------------------------------- |
| 角色         | MAIN / ISSUER / AUDITOR / INVESTOR 等 |
| KYB/KYC 状态 | PENDING / VERIFIED / SUSPENDED        |
| 管辖区域     | CN / HK / US 等                       |
| 钱包地址     | 绑定的链上地址                        |
| 能力列表     | TICKET_ISSUE / TICKET_VERIFY 等       |

#### 3.3.8 操作按钮

| 操作     | 权限          | 说明         |
| -------- | ------------- | ------------ |
| 编辑     | 控制者        | 进入编辑模式 |
| 停用     | 控制者/管理员 | 停用此 DID   |
| 查看历史 | 所有人        | 查看版本历史 |

---

### 3.7 DID 解析

**页面路径**: `/did/resolve`

**功能**: 输入任意 DID，解析并展示其 DID Document。

**表单**:

| 字段     | 类型     | 说明                   |
| -------- | -------- | ---------------------- |
| DID      | 文本输入 | 输入完整 DID 或别名    |
| 跳过缓存 | 开关     | 强制从链上获取最新数据 |

**结果展示**:

- 成功: 展示 DID Document（JSON 格式 + 可视化）
- 失败: 展示错误信息（不存在 / 已停用 / 格式错误）

**解析元数据**:

| 字段     | 说明                    |
| -------- | ----------------------- |
| 解析时间 | 完成时间                |
| 耗时     | 毫秒                    |
| 是否缓存 | 是否来自缓存            |
| 内容类型 | application/did+ld+json |

---

### 3.8 DID 更新

**页面路径**: `/did/:did/edit`

**权限**: 仅控制者可编辑

#### 3.5.1 可更新内容

| 操作           | 说明                                 |
| -------------- | ------------------------------------ |
| 添加密钥       | 添加新的验证方法                     |
| 移除密钥       | 移除现有密钥（保留至少一个认证密钥） |
| 轮换密钥       | 用新密钥替换旧密钥                   |
| 添加服务       | 添加新的服务端点                     |
| 移除服务       | 移除现有服务端点                     |
| 更新 NATP 信息 | 更新角色、能力等元数据               |

#### 3.5.2 添加密钥表单

| 字段     | 类型 | 必填 | 说明                                            |
| -------- | ---- | ---- | ----------------------------------------------- |
| 密钥 ID  | 文本 | 是   | 片段标识，如 `key-backup`                       |
| 密钥类型 | 下拉 | 是   | secp256k1 / P-256 / Ed25519                     |
| 公钥     | 文本 | 是   | JWK 格式 JSON                                   |
| 用途     | 多选 | 是   | authentication / assertionMethod / keyAgreement |

#### 3.5.3 添加服务表单

| 字段     | 类型 | 必填 | 说明                               |
| -------- | ---- | ---- | ---------------------------------- |
| 服务 ID  | 文本 | 是   | 片段标识，如 `sidecar`             |
| 服务类型 | 下拉 | 是   | NatpSidecar / NatpConsole / 自定义 |
| 内部端点 | 文本 | 否   | VPN 内网地址                       |
| 外部端点 | 文本 | 否   | 公网地址                           |

#### 3.5.4 更新确认

所有更新操作需要：

1. 使用控制者私钥签名
2. 确认弹窗提示操作不可撤销
3. 提交后等待链上确认

---

### 3.9 DID 停用

**触发**: DID 详情页 → 停用按钮

**流程**:

1. 点击停用按钮
2. 选择停用原因：
   - `VOLUNTARY` - 自愿停用
   - `KEY_COMPROMISED` - 密钥泄露
   - `REVOKED_BY_AUTHORITY` - 管理员撤销（仅管理员）
3. 填写详细说明（可选）
4. 使用私钥签名确认
5. 二次确认弹窗（警告不可恢复）
6. 提交停用请求

**影响**:

- DID 标记为 `deactivated: true`
- 无法再用于任何协议交互
- 关联的 Ticket 签发能力失效
- 节点将被移出网络

---

### 3.10 密钥管理工具

**页面路径**: `/did/tools/keygen`

**功能**: 独立的密钥生成工具页面

#### 3.7.1 生成新密钥对

| 字段 | 类型 | 选项                        |
| ---- | ---- | --------------------------- |
| 算法 | 下拉 | secp256k1 / P-256 / Ed25519 |

**输出**:

| 内容     | 格式                 | 操作        |
| -------- | -------------------- | ----------- |
| 私钥     | JWK JSON             | 复制 / 下载 |
| 公钥     | JWK JSON             | 复制 / 下载 |
| DID 预览 | 文本                 | 复制        |
| 钱包地址 | 0x... (仅 secp256k1) | 复制        |

**安全提示**:

- 红色警告框：私钥仅显示一次，请立即备份
- 离开页面确认：是否已备份私钥？

#### 3.7.2 导入现有密钥

| 字段 | 类型 | 说明              |
| ---- | ---- | ----------------- |
| 私钥 | 文本 | 粘贴 JWK 格式私钥 |

**输出**:

- 派生的公钥
- 对应的 DID
- 验证密钥格式是否正确

---

## 4. 页面结构

```
# 认证相关
/login                         # Web2 登录
/register                      # Web2 注册
/connect-wallet                # 钱包连接引导页

# DID 管理
/did                           # DID 列表（管理员）
/did/create                    # 创建 DID（需钱包连接）
/did/upgrade                   # 能力升级中心
/did/upgrade/kyc               # KYC 认证流程
/did/upgrade/expert            # 专家资质认证
/did/resolve                   # DID 解析工具
/did/tools/keygen              # 密钥生成工具
/did/:did                      # DID 详情
/did/:did/edit                 # DID 编辑
/did/:did/history              # DID 版本历史

# 用户设置
/settings/account              # 账户设置
/settings/wallets              # 钱包管理（绑定/解绑）
/settings/security             # 安全设置
/settings/capabilities         # 我的能力（查看已解锁能力）
```

---

## 5. Mock 数据结构

### 5.1 用户账户（Web2）

```typescript
interface User {
  id: string;
  email: string;
  phone?: string;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string;
  updatedAt: string;

  // 身份层级
  identityLevel: 0 | 1 | 2 | 3;

  // 绑定的钱包
  wallets: WalletBinding[];

  // 关联的 DID（Level 2+）
  did?: string;

  // KYC 状态（Level 3）
  kycStatus?: "NONE" | "PENDING" | "VERIFIED" | "REJECTED";
  kycLevel?: "BASIC" | "STANDARD" | "ACCREDITED";
}

interface WalletBinding {
  address: string;
  chainId: number;
  walletType: "metamask" | "walletconnect" | "coinbase" | "okx";
  isPrimary: boolean;
  boundAt: string;
}
```

### 5.2 认证状态

```typescript
interface AuthState {
  // Web2 登录状态
  isLoggedIn: boolean;
  user: User | null;
  accessToken: string | null;

  // 钱包连接状态
  isWalletConnected: boolean;
  walletAddress: string | null;
  chainId: number | null;

  // DID 状态
  hasDID: boolean;
  did: string | null;
  didDocument: DIDDocument | null;

  // 计算属性
  identityLevel: 0 | 1 | 2 | 3;
  canWrite: boolean; // Level 2+
  canInvest: boolean; // Level 3
}
```

### 5.3 DID Document

```typescript
interface DIDDocument {
  "@context": string[];
  id: string; // DID 标识符
  controller: string[]; // 控制者 DID 列表
  verificationMethod: VerificationMethod[];
  authentication: string[]; // 密钥 ID 引用
  assertionMethod?: string[];
  keyAgreement?: string[];
  service?: ServiceEndpoint[];
  natp?: NATPExtension;
}

interface VerificationMethod {
  id: string; // did:natp:xxx#key-auth
  type:
    | "EcdsaSecp256k1VerificationKey2019"
    | "JsonWebKey2020"
    | "Ed25519VerificationKey2020";
  controller: string;
  publicKeyJwk: JsonWebKey;
}

interface ServiceEndpoint {
  id: string; // did:natp:xxx#sidecar
  type: "NatpSidecar" | "NatpConsole" | "NatpAuditApi" | string;
  serviceEndpoint:
    | string
    | {
        internal?: string;
        external?: string;
      };
}

interface NATPExtension {
  role: "MAIN" | "ISSUER" | "AUDITOR" | "CUSTODIAN" | "CREATOR" | "INVESTOR";
  registeredAt: string;
  kybStatus?: "PENDING" | "VERIFIED" | "SUSPENDED" | "REVOKED";
  jurisdictions?: string[];
  walletAddress?: string;
  capabilities?: string[];
  parentNode?: string; // 托管模式
}
```

### 5.4 DID 列表项

```typescript
interface DIDListItem {
  did: string;
  namespace: "main" | "node" | "user";
  identifier: string;
  role: string;
  status: "active" | "deactivated";
  kybStatus?: string;
  createdAt: string;
  updatedAt: string;
}
```

### 5.5 解析结果

```typescript
interface DIDResolutionResult {
  didDocument: DIDDocument | null;
  didResolutionMetadata: {
    contentType?: string;
    retrieved: string;
    duration: number; // 毫秒
    cached: boolean;
    error?: string;
    errorMessage?: string;
  };
  didDocumentMetadata: {
    created: string;
    updated: string;
    versionId: string;
    deactivated: boolean;
    canonicalId?: string;
    equivalentId?: string[];
  };
}
```

### 5.6 创建请求

```typescript
interface CreateDIDRequest {
  namespace: "user" | "node";
  publicKeyJwk: JsonWebKey;
  alias?: string; // 仅 node 命名空间
  serviceEndpoints?: ServiceEndpoint[];
  natp?: Partial<NATPExtension>;
  proof: {
    type: string;
    created: string;
    verificationMethod: string;
    proofPurpose: "authentication";
    jws: string;
  };
}
```

### 5.7 更新请求

```typescript
interface UpdateDIDRequest {
  addKeys?: VerificationMethod[];
  removeKeys?: string[]; // 密钥片段 ID
  addServices?: ServiceEndpoint[];
  removeServices?: string[]; // 服务片段 ID
  updateNATP?: Partial<NATPExtension>;
  proof: {
    type: string;
    created: string;
    verificationMethod: string;
    proofPurpose: "authentication";
    jws: string;
  };
}
```

---

## 6. 后端 API 对照

### 6.1 认证 API（Web2）

| 前端功能   | 后端 API                        | 方法 |
| ---------- | ------------------------------- | ---- |
| 邮箱注册   | `/api/v1/auth/register`         | POST |
| 发送验证码 | `/api/v1/auth/send-code`        | POST |
| 邮箱登录   | `/api/v1/auth/login`            | POST |
| 验证码登录 | `/api/v1/auth/login/code`       | POST |
| OAuth 登录 | `/api/v1/auth/oauth/{provider}` | GET  |
| 刷新 Token | `/api/v1/auth/refresh`          | POST |
| 登出       | `/api/v1/auth/logout`           | POST |

### 6.2 钱包绑定 API

| 前端功能           | 后端 API                   | 方法 |
| ------------------ | -------------------------- | ---- |
| 获取签名消息       | `/api/v1/wallet/nonce`     | GET  |
| 绑定钱包           | `/api/v1/wallet/bind`      | POST |
| 解绑钱包           | `/api/v1/wallet/unbind`    | POST |
| 钱包列表           | `/api/v1/wallet/list`      | GET  |
| 检查地址是否有 DID | `/api/v1/wallet/check-did` | GET  |

### 6.3 DID API

| 前端功能      | 后端 API                       | 方法   |
| ------------- | ------------------------------ | ------ |
| 创建 DID      | `/api/v1/did/register`         | POST   |
| DID 列表      | `/api/v1/did`                  | GET    |
| DID 详情/解析 | `/api/v1/did/resolve/{did}`    | GET    |
| 更新 DID      | `/api/v1/did/update/{did}`     | PATCH  |
| 停用 DID      | `/api/v1/did/deactivate/{did}` | DELETE |

### 6.4 能力升级 API

| 前端功能         | 后端 API                | 方法 |
| ---------------- | ----------------------- | ---- |
| 获取可升级能力   | `/api/v1/capabilities`  | GET  |
| 发起 KYC 认证    | `/api/v1/kyc/start`     | POST |
| KYC 回调         | `/api/v1/kyc/callback`  | POST |
| 查询 KYC 状态    | `/api/v1/kyc/status`    | GET  |
| 申请专家资质     | `/api/v1/expert/apply`  | POST |
| 查询专家资质状态 | `/api/v1/expert/status` | GET  |

---

## 7. 交互规范

### 7.1 状态颜色

| 状态   | 颜色         | 说明         |
| ------ | ------------ | ------------ |
| 活跃   | 绿色 #22C55E | DID 正常可用 |
| 已停用 | 红色 #EF4444 | DID 已失效   |

### 7.2 命名空间图标/标签

| 命名空间 | 标签颜色 | 说明     |
| -------- | -------- | -------- |
| main     | 紫色     | 联盟成员 |
| node     | 蓝色     | 机构节点 |
| user     | 灰色     | 普通用户 |

### 7.3 敏感操作确认

| 操作       | 确认方式                 |
| ---------- | ------------------------ |
| 生成密钥对 | 提示备份私钥，确认已备份 |
| 移除密钥   | 警告弹窗，确认操作       |
| 停用 DID   | 危险操作弹窗 + 签名确认  |

### 7.4 私钥处理

- **永不上传**: 私钥仅在浏览器中使用
- **签名本地化**: 所有签名操作在前端完成
- **警告提示**: 任何涉及私钥的操作都要警告用户

---

## 8. 前端密钥生成实现

需要使用 Web Crypto API 实现客户端密钥生成：

```typescript
// 伪代码示例
async function generateKeyPair(algorithm: "secp256k1" | "P-256") {
  if (algorithm === "P-256") {
    // Web Crypto 原生支持
    const keyPair = await crypto.subtle.generateKey(
      { name: "ECDSA", namedCurve: "P-256" },
      true,
      ["sign", "verify"],
    );
    return exportToJWK(keyPair);
  } else {
    // secp256k1 需要使用第三方库如 @noble/secp256k1
    return generateSecp256k1KeyPair();
  }
}
```

**依赖库建议**:

| 库                       | 用途                     |
| ------------------------ | ------------------------ |
| `@noble/secp256k1`       | secp256k1 密钥生成/签名  |
| `@noble/hashes`          | SHA256 等哈希算法        |
| `jose`                   | JWT/JWS 签名             |
| `wagmi`                  | React 钱包连接 Hooks     |
| `viem`                   | 以太坊交互库             |
| `@rainbow-me/rainbowkit` | 钱包连接 UI 组件（可选） |
| `connectkit`             | 钱包连接 UI 组件（可选） |

---

## 9. 权限控制

### 9.1 基于身份层级

| 操作           | 最低身份层级         |
| -------------- | -------------------- |
| 浏览公开内容   | Level 0 (Web2)       |
| 连接钱包       | Level 0 (Web2)       |
| 创建 DID       | Level 1 (钱包已连接) |
| 解析任意 DID   | Level 0 (Web2)       |
| 更新自己的 DID | Level 2 (DID 已创建) |

### 9.2 基于 DID 能力

| 操作           | 所需能力                                      |
| -------------- | --------------------------------------------- |
| 申请资源访问   | `TICKET_REQUEST` (默认有)                     |
| 查看授权资产   | `ASSET_VIEW` (默认有)                         |
| 投资普通 RWA   | `ASSET_INVEST` (需 KYC Standard)              |
| 投资高净值 RWA | `ASSET_INVEST_ACCREDITED` (需 KYC Accredited) |
| 签发审计证明   | `AUDIT_ATTEST` (需专家资质)                   |
| 发行资产       | `ASSET_ISSUE` (需机构 KYB)                    |

### 9.3 管理员权限

| 操作              | 所需权限           |
| ----------------- | ------------------ |
| 查看所有 DID 列表 | did:read           |
| 停用任意 DID      | did:deactivate:any |
| 分配 DID 别名     | did:alias:assign   |
| 审核专家资质      | expert:approve     |

---

## 10. 后续迭代

- [ ] 助记词导入/导出
- [ ] 硬件钱包集成 (Ledger/Trezor)
- [ ] 多签控制支持
- [ ] DID 版本对比
- [ ] 批量 DID 导入
- [ ] DID 统计分析面板
