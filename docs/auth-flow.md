# 认证与 DID 绑定流程

## 认证模型总览

```mermaid
flowchart TD
  subgraph authMethods [认证方式]
    R["注册\nPOST /auth/register"] --> C[LoginResponse]
    A["密码登录\nPOST /auth/password/login"] --> C
    B["SIWE 钱包登录\nPOST /auth/siwe/login"] --> C
  end
  C --> D["tokens + IdentitySummary"]
  D --> E["GET /identity/me\n获取完整身份信息"]
  E --> F["IdentityResponse"]
```

- **IdentitySummary**（登录响应）: `id`, `type`, `subject`, `display_name`, `did`（did 来自 Account）
- **IdentityResponse**（/identity/me）: `id`, `account_id`, `type`, `is_default`, `display_name`, `email`, `created_at`, `updated_at`（无 `did` 字段）
- **AccountResponse**（Account 级别）: 包含 `did`（nullable）和 `has_did`（boolean）
- DID 绑定在 **Account 级别**，非 Identity 级别

## 密码登录流程

密码登录后，用户需手动连接钱包才能创建 DID。DID 状态通过 `identity.did` 和 `lookupByAddress` 两种方式获取。

```mermaid
sequenceDiagram
  participant U as 用户
  participant F as 前端
  participant W as Wallet
  participant S as 后端
  U->>F: 输入 username/password
  F->>S: POST /auth/password/login
  S-->>F: { access_token, refresh_token, identity }
  alt identity.did 不为空
    F->>S: GET /did/resolve/{did}
    S-->>F: DID Document
    Note over F: 已有 DID，加载到前端 state
  else identity.did 为空
    Note over F: 无 DID，进入主页
    U->>F: 前往创建 DID / 连接钱包
    F->>W: 连接钱包 (wagmi/RainbowKit)
    W-->>F: address, chainId
    F->>S: GET /did/lookup/address?address=0x...&chain_id=1
    alt 200, total > 0
      Note over F: 该地址已有 DID，加载到前端 state
    else 404
      Note over F: 无 DID，引导创建
    end
  end
```

`GET /did/lookup/address` 替代了原来的 `walletApi.checkDID(address)`。

## SIWE 钱包登录流程

钱包登录使用 SIWE (Sign-In with Ethereum) 协议，登录即完成钱包关联。

```mermaid
sequenceDiagram
  participant U as 用户
  participant F as 前端
  participant W as Wallet
  participant S as 后端
  U->>F: 选择"钱包登录"
  F->>W: 连接钱包 (wagmi/RainbowKit)
  W-->>F: address, chainId
  F->>S: GET /auth/siwe/message?address=0x...&chain_id=1
  S-->>F: { nonce, message, expires_at }
  F->>W: signMessage(message)
  W-->>F: signature
  F->>S: POST /auth/siwe/login { message, signature }
  S-->>F: { access_token, refresh_token, identity }
  alt identity.did 不为空
    F->>S: GET /did/resolve/{did}
    S-->>F: DID Document
    Note over F: 已有 DID，加载到前端 state
  else identity.did 为空
    Note over F: 无 DID，引导创建
  end
```

SIWE 登录账户天然与钱包地址绑定，`identity.did` 已反映该账户的 DID 状态，无需额外调用 `lookupByAddress`。

## DID 创建与绑定

```mermaid
sequenceDiagram
  participant F as 前端
  participant W as Wallet
  participant S as 后端
  F->>W: signMessage(创建 DID 签名消息)
  W-->>F: signature
  F->>S: POST /did/register { namespace, publicKeyJwk, signature, signedAt }
  S-->>F: { did, document }
  F->>S: POST /identity/me/did { did }
  S-->>F: 204 No Content
  Note over F: DID 绑定到 Account，更新前端 state
```

- `POST /identity/me/did` 仅在新创建 DID 后调用，将 DID 绑定到当前 Account
- 返回 204 No Content；409 表示 DID 已绑定到其他 Account
- 已有 DID（通过 `identity.did` 或 `lookupByAddress` 查到）无需再绑定
