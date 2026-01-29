# 节点管理 - 联盟管理

**页面路径**: `/federation`, `/federation/:did`  
**页面组件**: `FederationPage.tsx`, `MemberDetailPage.tsx`

---

## 1. 功能说明

管理 Trust Anchor 联盟（PoA 验证节点），包括联盟状态监控、成员管理、共识健康。

---

## 2. 联盟概览页

### 2.1 页面路径

`/federation`

### 2.2 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│ 页面标题: 联盟管理                              [治理投票 →]    │
├─────────────────────────────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌─────────┐ │
│ │ 联盟成员  │ │ 在线成员  │ │ 共识状态  │ │ 最新区块  │ │待处理投票│ │
│ │    4     │ │    4     │ │ 🟢 正常  │ │ #12345678│ │    2    │ │
│ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └─────────┘ │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ 联盟成员列表                                                    │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 节点名称      │ DID          │ 状态  │ 区块高度 │ 投票权重 │ │
│ ├─────────────────────────────────────────────────────────────┤ │
│ │ 主节点-华东   │ did:natp:... │ 🟢在线│ #12345678│ 25%     │ │
│ │ 主节点-华北   │ did:natp:... │ 🟢在线│ #12345677│ 25%     │ │
│ │ 主节点-华南   │ did:natp:... │ 🟢在线│ #12345678│ 25%     │ │
│ │ 主节点-西南   │ did:natp:... │ 🟢在线│ #12345676│ 25%     │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 联盟状态卡片

| 指标         | 说明                 | 显示格式       |
| ------------ | -------------------- | -------------- |
| 联盟成员总数 | 当前验证节点数量     | 数字           |
| 在线成员     | 当前在线的验证节点数 | 数字           |
| 共识状态     | 正常/降级/异常       | 带颜色标签     |
| 最新区块     | 区块高度 + 时间      | #xxx (x分钟前) |
| 待处理投票   | 待投票的提案数       | 数字（可点击） |

### 2.4 共识状态规则

| 状态 | 条件             | 颜色 | 说明           |
| ---- | ---------------- | ---- | -------------- |
| 正常 | ≥67% 成员在线    | 绿色 | 共识正常运行   |
| 降级 | 50%-67% 成员在线 | 黄色 | 共识可能受影响 |
| 异常 | <50% 成员在线    | 红色 | 无法达成共识   |

### 2.5 成员列表字段

| 字段     | 说明           | 宽度 |
| -------- | -------------- | ---- |
| 节点名称 | 验证节点名称   | 20%  |
| DID      | 节点标识       | 20%  |
| 状态     | 在线/离线      | 10%  |
| 区块高度 | 同步的区块高度 | 15%  |
| 最后出块 | 最近出块时间   | 15%  |
| 投票权重 | 权重比例       | 10%  |
| 加入时间 | 加入联盟时间   | 10%  |

---

## 3. 成员详情页

### 3.1 页面路径

`/federation/:did`

### 3.2 页面布局

```
┌─────────────────────────────────────────────────────────────────┐
│ ← 返回联盟    主节点-华东                                        │
│               did:natp:main:east-1                              │
│               [🟢 在线] [同步: ✅ 已同步]                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────────────────────┐ ┌─────────────────────────────┐ │
│ │ 基本信息                     │ │ 运行状态                     │ │
│ │                             │ │                             │ │
│ │ 节点名称: 主节点-华东        │ │ 在线状态: 🟢 在线            │ │
│ │ DID: did:natp:main:east-1   │ │ 同步状态: ✅ 已同步           │ │
│ │ 钱包地址: 0x1234...abcd     │ │ 当前区块: #12345678          │ │
│ │ 端点: https://east-1.rwa... │ │ 出块数量: 234,567            │ │
│ │ 地理位置: 上海               │ │ 最后出块: 5 分钟前           │ │
│ │ 运营方: RWA Foundation      │ │ 在线时长: 45 天 12 小时      │ │
│ │ 投票权重: 25%               │ │ 可用性: 99.95%              │ │
│ │ 加入时间: 2025-01-01        │ │                             │ │
│ └─────────────────────────────┘ └─────────────────────────────┘ │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ 出块历史                                           [刷新] │   │
│ │                                                           │   │
│ │ 时间         │ 区块高度   │ 交易数 │ Gas Used            │   │
│ │ 10:30:00    │ #12345678  │ 15     │ 2,500,000           │   │
│ │ 10:25:00    │ #12345670  │ 8      │ 1,200,000           │   │
│ │ 10:20:00    │ #12345662  │ 12     │ 1,800,000           │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
│ ┌───────────────────────────────────────────────────────────┐   │
│ │ 投票记录                                                   │   │
│ │                                                           │   │
│ │ 提案                         │ 投票   │ 时间              │   │
│ │ 节点入网申请 #app-001        │ ✅ 赞成 │ 2025-01-20       │   │
│ │ 策略变更 #policy-002         │ ❌ 反对 │ 2025-01-18       │   │
│ └───────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 4. 数据流程

### 4.1 页面加载流程

```mermaid
flowchart LR
    A[进入联盟页面] --> B[获取联盟状态]
    A --> C[获取成员列表]
    B --> D[显示状态卡片]
    C --> E[显示成员表格]
```

### 4.2 共识状态判断流程

```mermaid
flowchart TD
    A[获取在线成员数] --> B{在线比例}
    B -->|≥67%| C[状态: 正常<br/>颜色: 绿色]
    B -->|50%-67%| D[状态: 降级<br/>颜色: 黄色]
    B -->|<50%| E[状态: 异常<br/>颜色: 红色]
```

### 4.3 时序图

```mermaid
sequenceDiagram
    participant U as 用户
    participant P as FederationPage
    participant API as federationApi
    participant B as Backend

    U->>P: 访问 /federation
    par 并行请求
        P->>API: getStatus()
        API->>B: GET /federation
        B->>API: { status }
        API->>P: 返回联盟状态
    and
        P->>API: listMembers()
        API->>B: GET /federation/members
        B->>API: { members[] }
        API->>P: 返回成员列表
    end
    P->>U: 渲染页面

    loop 每30秒自动刷新
        P->>API: getStatus()
        P->>API: listMembers()
        API->>P: 更新数据
        P->>P: 刷新显示
    end
```

---

## 5. 状态管理

### 5.1 联盟概览状态

```typescript
interface FederationPageState {
  // 联盟状态
  status: FederationStatus | null;
  statusLoading: boolean;

  // 成员列表
  members: FederationMember[];
  membersLoading: boolean;

  // 错误
  error: string | null;
}
```

### 5.2 成员详情状态

```typescript
interface MemberDetailState {
  // 成员数据
  member: FederationMember | null;
  loading: boolean;
  error: string | null;

  // 出块历史
  blocks: BlockRecord[];
  blocksLoading: boolean;

  // 投票记录
  voteHistory: VoteRecord[];
  voteHistoryLoading: boolean;
}

interface BlockRecord {
  blockNumber: number;
  timestamp: string;
  transactions: number;
  gasUsed: number;
}
```

---

## 6. API 调用

### 6.1 获取联盟状态

```typescript
// GET /api/federation
federationApi.getStatus(): Promise<FederationStatus>
```

### 6.2 获取成员列表

```typescript
// GET /api/federation/members
federationApi.listMembers(): Promise<FederationMember[]>
```

### 6.3 获取成员详情

```typescript
// GET /api/federation/members/:did
federationApi.getMember(did: string): Promise<FederationMember>
```

### 6.4 获取出块历史

```typescript
// GET /api/federation/members/:did/blocks
federationApi.getMemberBlocks(
  did: string,
  params?: PaginatedRequest
): Promise<PaginatedResponse<BlockRecord>>
```

---

## 7. 组件拆分

| 组件                   | 说明           | 路径                                             |
| ---------------------- | -------------- | ------------------------------------------------ |
| `FederationPage`       | 联盟概览页     | `pages/federation/FederationPage.tsx`            |
| `MemberDetailPage`     | 成员详情页     | `pages/federation/MemberDetailPage.tsx`          |
| `FederationStatusCard` | 联盟状态卡片组 | `components/federation/FederationStatusCard.tsx` |
| `ConsensusIndicator`   | 共识状态指示器 | `components/federation/ConsensusIndicator.tsx`   |
| `MemberCard`           | 成员卡片       | `components/federation/MemberCard.tsx`           |
| `MemberTable`          | 成员表格       | `components/federation/MemberTable.tsx`          |
| `BlockHistory`         | 出块历史       | `components/federation/BlockHistory.tsx`         |
| `MemberVoteHistory`    | 投票记录       | `components/federation/MemberVoteHistory.tsx`    |

---

## 8. 自动刷新

| 数据     | 刷新间隔 | 说明               |
| -------- | -------- | ------------------ |
| 联盟状态 | 30 秒    | 区块高度、在线状态 |
| 成员列表 | 30 秒    | 状态、区块高度     |
| 出块历史 | 60 秒    | 新出块记录         |

### 8.1 实现方式

```typescript
// 使用 useInterval hook
useInterval(() => {
  fetchStatus();
  fetchMembers();
}, 30000); // 30 秒

// 页面不可见时暂停刷新
const isVisible = usePageVisibility();
useEffect(() => {
  if (!isVisible) return;
  // 启动刷新...
}, [isVisible]);
```

---

## 9. 错误状态

### 9.1 加载失败

```
┌─────────────────────────────────────┐
│         ⚠️ 加载失败                  │
│                                     │
│    无法获取联盟状态，请稍后重试       │
│                                     │
│         [重试]                       │
└─────────────────────────────────────┘
```

### 9.2 成员不存在

```
┌─────────────────────────────────────┐
│         ❌ 成员不存在                │
│                                     │
│    未找到 DID 为 xxx 的联盟成员      │
│                                     │
│         [返回联盟]                   │
└─────────────────────────────────────┘
```
