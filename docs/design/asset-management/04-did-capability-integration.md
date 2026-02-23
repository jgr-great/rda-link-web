# 资产模块 - DID 能力联动

**说明**: 本文档细化资产列表、资产详情与 DID 能力的联动规则，包括脱敏、按钮可用性与文案。

---

## 1. 涉及的能力

| 能力                    | 来源           | 说明                           |
| ----------------------- | -------------- | ------------------------------ |
| ASSET_VIEW              | 创建 DID 时获得 | 允许查看资产完整详情           |
| ASSET_INVEST            | KYC 升级获得   | 允许投资普通 RWA 资产          |
| ASSET_INVEST_ACCREDITED | KYC Accredited | 允许投资仅限合格投资者的资产   |

- 能力定义与升级路径见 `src/constants/capabilities.ts`、`src/pages/did/upgrade/`。

---

## 2. 前置条件层级

与 `PrerequisiteGuard` 一致，优先级从高到低：

| 层级   | 条件           | 引导文案           | 跳转/操作        |
| ------ | -------------- | ------------------ | ---------------- |
| login  | 未登录         | 请先登录           | 前往登录 → /login |
| wallet | 未连接钱包     | 请先连接钱包       | 连接钱包 → /connect-wallet |
| did    | 未创建 DID     | 请先创建 DID       | 创建 DID → /did/create |
| passed | 已登录+钱包+DID | -                  | 正常展示         |

- 资产列表：可不强制 DID，允许进入列表；点击详情时再校验。
- 资产详情：进入详情页时，若未登录/未连接钱包/未创建 DID，使用 PrerequisiteCard 对应层级引导，不展示资产内容。

---

## 3. 列表页与能力

### 3.1 是否强制登录/DID

| 策略     | 说明                                                     |
| -------- | -------------------------------------------------------- |
| 推荐     | 列表页不强制登录，所有人可见列表（可脱敏敏感字段）；点击行时若未满足前置条件则详情页展示 PrerequisiteCard |
| 备选     | 列表页也包在 PrerequisiteGuard 内，未登录则整页引导登录  |

### 3.2 无 ASSET_VIEW 时列表展示

| 选项     | 说明                                                     |
| -------- | -------------------------------------------------------- |
| 选项 A   | 列表正常展示全部字段，详情页再做「无 ASSET_VIEW 则脱敏/引导」 |
| 选项 B   | 列表对敏感字段脱敏（如发行方名称显示为 ***），详情页同详情规则 |

- 推荐选项 A，实现简单，详情页统一做能力校验。

---

## 4. 详情页与能力

### 4.1 有/无 ASSET_VIEW

| 条件         | 详情页表现                                                 |
| ------------ | ---------------------------------------------------------- |
| 无 ASSET_VIEW | 不展示资产内容，展示 PrerequisiteCard：「请先创建 DID 以查看资产详情」+ 按钮「创建 DID」 |
| 有 ASSET_VIEW | 展示完整基本信息、发行方、合规状态、描述等                 |

- 无 ASSET_VIEW 时仍可请求 getDetail(id)，用于判断 404；也可不请求详情直接展示 PrerequisiteCard（若产品希望减少未授权请求则可选）。

### 4.2 脱敏规则（若采用「无 ASSET_VIEW 仍展示部分信息」）

若产品选择「无 ASSET_VIEW 时展示部分脱敏内容」而非整页 PrerequisiteCard，则建议：

| 字段类型     | 有 ASSET_VIEW | 无 ASSET_VIEW   |
| ------------ | ------------- | --------------- |
| 名称、类型、状态、合规 | 展示          | 展示            |
| 发行方 DID/名称 | 展示        | *** 或「登录后可见」 |
| 简介、描述   | 展示          | *** 或「创建 DID 后可见」 |

- 当前设计推荐：无 ASSET_VIEW 不展示资产内容，仅 PrerequisiteCard，不单独做字段级脱敏。

---

## 5. 投资按钮与能力

### 5.1 规则矩阵

| 用户能力                     | 资产要求（accreditedOnly / requiredKycLevel） | 投资按钮       | 文案/说明           |
| ---------------------------- | ---------------------------------------------- | -------------- | ------------------- |
| 无 ASSET_INVEST               | 任意                                           | 禁用           | 「完成 KYC 后可投资」 |
| 有 ASSET_INVEST，无 ACCREDITED | 普通（非仅合格投资者）                         | 可用           | 「投资」            |
| 有 ASSET_INVEST，无 ACCREDITED | 仅合格投资者                                   | 禁用           | 「该资产仅限合格投资者」 |
| 有 ASSET_INVEST_ACCREDITED    | 任意                                           | 可用           | 「投资」            |

### 5.2 实现要点

- 使用 `useHasCapability("ASSET_INVEST")`、`useHasCapability("ASSET_INVEST_ACCREDITED")`。
- 根据 `AssetDetail.accreditedOnly === true` 或 `requiredKycLevel === "ACCREDITED"` 判断是否为「仅限合格投资者」资产。
- 按钮禁用时仍可展示，点击无操作或 Tooltip 说明原因；文案与 `src/pages/settings/CapabilitiesPage.tsx`、`src/services/mock/data.ts` 的 capabilityInfo 保持一致风格。

### 5.3 投资动效（占位）

- 当前阶段「投资」可占位：点击后跳转「即将开放」页或弹窗提示，或跳转 KYC 升级页 `/did/upgrade/kyc`（当无 ASSET_INVEST 时）。

---

## 6. 文案汇总

| 场景                     | 文案建议                                       |
| ------------------------ | ---------------------------------------------- |
| 未登录（详情页）         | 「请先登录」+ 按钮「前往登录」                  |
| 未连接钱包（详情页）     | 「请先连接钱包」+ 按钮「连接钱包」             |
| 未创建 DID（详情页）     | 「请先创建 DID 以查看资产详情」+ 按钮「创建 DID」 |
| 无 ASSET_INVEST，投资按钮 | 按钮禁用，文案「完成 KYC 后可投资」或 Tooltip 同文案 |
| 仅合格投资者资产，无 ACCREDITED | 按钮禁用，文案「该资产仅限合格投资者」   |

---

## 7. 与现有组件的衔接

| 组件/Store           | 用法                                                     |
| -------------------- | -------------------------------------------------------- |
| useAuthStore         | isLoggedIn, hasDID, capabilities                         |
| useHasCapability(cap) | 来自 stores/auth.ts，判断单能力                          |
| PrerequisiteGuard    | 可包在详情页外层，requireDID=true；或不用 Guard，页内根据 level 渲染 PrerequisiteCard |
| PrerequisiteCard     | 未满足前置条件时渲染，icon/title/description/action 与 did 模块一致 |
