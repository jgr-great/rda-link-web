import type { User, DIDListItem, DIDDocument } from '@/types'

// ============================================================================
// Mock Users
// ============================================================================

export const mockUsers: Record<string, User> = {
  'user-1': {
    id: 'user-1',
    email: 'alice@example.com',
    emailVerified: true,
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-15T00:00:00Z',
    identityLevel: 2,
    wallets: [
      {
        address: '0x1234567890abcdef1234567890abcdef12345678',
        chainId: 1,
        walletType: 'metamask',
        isPrimary: true,
        boundAt: '2025-01-10T00:00:00Z',
      },
    ],
    did: 'did:natp:user:alice',
    kycStatus: 'VERIFIED',
    kycLevel: 'STANDARD',
  },
}

// ============================================================================
// Mock DIDs
// ============================================================================

export const mockDIDList: DIDListItem[] = [
  {
    did: 'did:natp:main:east-1',
    namespace: 'main',
    identifier: 'east-1',
    role: 'MAIN',
    status: 'active',
    capabilities: ['TICKET_ISSUE', 'TICKET_VERIFY'],
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  {
    did: 'did:natp:node:law-firm-shanghai',
    namespace: 'node',
    identifier: 'law-firm-shanghai',
    role: 'ISSUER',
    status: 'active',
    kybStatus: 'VERIFIED',
    capabilities: ['TICKET_VERIFY', 'ASSET_HOST', 'ASSET_ISSUE'],
    createdAt: '2025-01-10T00:00:00Z',
    updatedAt: '2025-01-15T00:00:00Z',
  },
  {
    did: 'did:natp:node:accounting-firm-beijing',
    namespace: 'node',
    identifier: 'accounting-firm-beijing',
    role: 'AUDITOR',
    status: 'active',
    kybStatus: 'VERIFIED',
    capabilities: ['TICKET_VERIFY', 'AUDIT_ATTEST'],
    createdAt: '2025-01-12T00:00:00Z',
    updatedAt: '2025-01-12T00:00:00Z',
  },
  {
    did: 'did:natp:user:alice',
    namespace: 'user',
    identifier: 'alice',
    role: 'INVESTOR',
    status: 'active',
    capabilities: ['TICKET_REQUEST', 'ASSET_VIEW', 'ASSET_INVEST'],
    createdAt: '2025-01-15T00:00:00Z',
    updatedAt: '2025-01-20T00:00:00Z',
  },
  {
    did: 'did:natp:user:bob',
    namespace: 'user',
    identifier: 'bob',
    role: 'INVESTOR',
    status: 'active',
    capabilities: ['TICKET_REQUEST', 'ASSET_VIEW'],
    createdAt: '2025-01-18T00:00:00Z',
    updatedAt: '2025-01-18T00:00:00Z',
  },
  {
    did: 'did:natp:user:expert-zhang',
    namespace: 'user',
    identifier: 'expert-zhang',
    role: 'EXPERT',
    status: 'active',
    capabilities: ['TICKET_REQUEST', 'ASSET_VIEW', 'AUDIT_ATTEST'],
    createdAt: '2025-01-20T00:00:00Z',
    updatedAt: '2025-01-22T00:00:00Z',
  },
]

export const mockDIDDocuments: Record<string, DIDDocument> = {
  'did:natp:user:alice': {
    '@context': ['https://www.w3.org/ns/did/v1', 'https://natp.io/ns/v1'],
    id: 'did:natp:user:alice',
    controller: ['did:natp:user:alice'],
    verificationMethod: [
      {
        id: 'did:natp:user:alice#key-auth',
        type: 'EcdsaSecp256k1VerificationKey2019',
        controller: 'did:natp:user:alice',
        publicKeyJwk: {
          kty: 'EC',
          crv: 'secp256k1',
          x: 'WfY7Px6AgH6x_abc123',
          y: 'bDQH6CJQI6Ow_def456',
        },
      },
    ],
    authentication: ['did:natp:user:alice#key-auth'],
    service: [],
    natp: {
      role: 'INVESTOR',
      registeredAt: '2025-01-15T00:00:00Z',
      kycStatus: 'VERIFIED',
      kycLevel: 'STANDARD',
      walletAddress: '0x1234567890abcdef1234567890abcdef12345678',
      capabilities: ['TICKET_REQUEST', 'ASSET_VIEW', 'ASSET_INVEST'],
    },
  },
  'did:natp:node:law-firm-shanghai': {
    '@context': ['https://www.w3.org/ns/did/v1', 'https://natp.io/ns/v1'],
    id: 'did:natp:node:law-firm-shanghai',
    controller: ['did:natp:node:law-firm-shanghai'],
    verificationMethod: [
      {
        id: 'did:natp:node:law-firm-shanghai#key-auth',
        type: 'EcdsaSecp256k1VerificationKey2019',
        controller: 'did:natp:node:law-firm-shanghai',
        publicKeyJwk: {
          kty: 'EC',
          crv: 'secp256k1',
          x: 'abc123xyz',
          y: 'def456uvw',
        },
      },
      {
        id: 'did:natp:node:law-firm-shanghai#key-ticket',
        type: 'JsonWebKey2020',
        controller: 'did:natp:node:law-firm-shanghai',
        publicKeyJwk: {
          kty: 'EC',
          crv: 'P-256',
          x: 'ghi789',
          y: 'jkl012',
        },
      },
    ],
    authentication: ['did:natp:node:law-firm-shanghai#key-auth'],
    assertionMethod: ['did:natp:node:law-firm-shanghai#key-ticket'],
    service: [
      {
        id: 'did:natp:node:law-firm-shanghai#sidecar',
        type: 'NatpSidecar',
        serviceEndpoint: {
          internal: '10.0.1.100:443',
          external: 'https://assets.law-firm-shanghai.rwa.com',
        },
      },
      {
        id: 'did:natp:node:law-firm-shanghai#console',
        type: 'NatpConsole',
        serviceEndpoint: 'https://console.law-firm-shanghai.rwa.com',
      },
    ],
    natp: {
      role: 'ISSUER',
      registeredAt: '2025-01-10T00:00:00Z',
      kybStatus: 'VERIFIED',
      jurisdictions: ['CN', 'HK'],
      walletAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
      capabilities: ['TICKET_VERIFY', 'ASSET_HOST', 'ASSET_ISSUE'],
    },
  },
}

// ============================================================================
// Capability Definitions
// ============================================================================

export const capabilityInfo = {
  TICKET_REQUEST: {
    name: '申请访问',
    description: '申请访问资产的 Ticket',
    requirement: '创建 DID 即可获得',
    icon: '🎫',
  },
  ASSET_VIEW: {
    name: '查看资产',
    description: '查看已授权的资产详情',
    requirement: '创建 DID 即可获得',
    icon: '👁️',
  },
  ASSET_INVEST: {
    name: '投资资产',
    description: '投资普通 RWA 资产',
    requirement: '完成 KYC Standard 认证',
    icon: '💰',
  },
  ASSET_INVEST_ACCREDITED: {
    name: '高净值投资',
    description: '投资高净值 RWA 资产',
    requirement: '完成 KYC Accredited 认证',
    icon: '💎',
  },
  AUDIT_ATTEST: {
    name: '签发证明',
    description: '作为专家签发审计证明',
    requirement: '完成专家资质认证',
    icon: '✍️',
  },
  ASSET_ISSUE: {
    name: '发行资产',
    description: '发行新的 RWA 资产',
    requirement: '完成机构 KYB 认证',
    icon: '📄',
  },
  ASSET_HOST: {
    name: '托管资产',
    description: '托管资产文件',
    requirement: '注册为机构节点',
    icon: '🏠',
  },
  TICKET_ISSUE: {
    name: '签发 Ticket',
    description: '签发访问授权 Ticket',
    requirement: '仅限 Trust Anchor',
    icon: '🔐',
  },
  TICKET_VERIFY: {
    name: '验证 Ticket',
    description: '验证访问授权 Ticket',
    requirement: '注册为节点',
    icon: '✅',
  },
}
