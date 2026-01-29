# NATP API 详细参考

## Ticket 管理

### 申请 Ticket

```http
POST /natp/v1/tickets
Content-Type: application/json
Authorization: Bearer <identity-token>

{
  "target_sovereign": "did:natp:node:issuer-a",
  "resources": ["/contracts/2024/001.pdf"],
  "scope": "asset:read",
  "purpose": "due_diligence",
  "context": {
    "device_id": "device-uuid",
    "session_id": "session-uuid"
  }
}
```

**响应** (200 OK):

```http
Content-Type: application/natp+jwt
X-Ticket-ID: jti-uuid-001
X-Ticket-Expires: 1703904000

eyJhbGciOiJFUzI1NiIsInR5cCI6Ik5BVFArSldUIiwia2lkIjoiZGlkOm5hdHA6bWFpbjpwcmltYXJ5I2tleS0xIn0...
```

### 查询 Ticket 状态

```http
GET /natp/v1/tickets/{jti}/status
Authorization: Bearer <node-credential>
```

**响应**:

```json
{
  "jti": "jti-uuid-001",
  "status": "ACTIVE",
  "issued_at": "2025-01-15T10:00:00Z",
  "expires_at": "2025-01-15T10:30:00Z",
  "subject": "did:natp:user:alice",
  "audience": "did:natp:node:issuer-a"
}
```

## 资源访问

### 获取资源

```http
GET /natp/v1/resources/contracts/2024/001.pdf
Authorization: Bearer <natp-ticket>
Accept: application/pdf
X-Trace-ID: trace-uuid
```

**响应**:

```http
Content-Type: application/pdf
Content-Length: 1048576
X-Resource-Hash: sha256:abc123...

<binary-content>
```

### 列出资源

```http
GET /natp/v1/resources?path=/contracts/2024/&limit=20
Authorization: Bearer <natp-ticket>
```

**响应**:

```json
{
  "resources": [
    {
      "uri": "/contracts/2024/001.pdf",
      "type": "DOCUMENT",
      "size": 1048576,
      "hash": "sha256:abc123...",
      "created_at": "2024-06-01T00:00:00Z"
    }
  ],
  "pagination": {
    "total": 45,
    "limit": 20,
    "offset": 0,
    "next": "/natp/v1/resources?path=/contracts/2024/&limit=20&offset=20"
  }
}
```

## 权限申请

```http
POST /natp/v1/permissions/apply
Authorization: Bearer <identity-token>

{
  "target_sovereign": "did:natp:node:issuer-a",
  "resources": ["/contracts/2024/**"],
  "scope": "asset:read",
  "purpose": "due_diligence",
  "justification": "Legal review for transaction #12345",
  "requested_duration": "P7D"
}
```

**响应** (202 Accepted):

```json
{
  "request_id": "req-uuid-001",
  "status": "PENDING",
  "created_at": "2025-01-15T10:00:00Z",
  "estimated_response": "2025-01-16T10:00:00Z"
}
```

## DID 解析

```http
GET /natp/v1/did/did:natp:node:issuer-a
Accept: application/did+ld+json
```

**响应**:

```json
{
  "@context": ["https://www.w3.org/ns/did/v1"],
  "id": "did:natp:node:issuer-a",
  "verificationMethod": [...],
  "authentication": ["did:natp:node:issuer-a#key-1"],
  "service": [
    {
      "id": "did:natp:node:issuer-a#sidecar",
      "type": "NatpSidecar",
      "serviceEndpoint": "https://issuer-a.example.com/natp"
    }
  ],
  "natp": {
    "role": "DATA_SOVEREIGN",
    "capabilities": ["TICKET_VERIFY", "RESOURCE_SERVE"],
    "status": "ACTIVE"
  }
}
```

## 实时事件 (SSE)

```http
GET /natp/v1/events
Accept: text/event-stream
Authorization: Bearer <token>
```

**响应**:

```
event: ticket_revoked
data: {"jti": "jti-uuid-001", "reason": "user_requested"}

event: permission_granted
data: {"request_id": "req-uuid-001", "status": "APPROVED"}
```

## 分页参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| limit | int | 20 | 每页数量 |
| offset | int | 0 | 偏移量 |
| cursor | string | - | 游标 (可选) |

## 速率限制

| 端点类型 | 默认限制 |
|----------|----------|
| Ticket 签发 | 100/min |
| 资源访问 | 1000/min |
| DID 解析 | 500/min |

响应头：

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 23
X-RateLimit-Reset: 1703904000
Retry-After: 30
```
