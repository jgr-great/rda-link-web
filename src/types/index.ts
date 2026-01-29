// ============================================================================
// Identity & Auth Types
// ============================================================================

export type IdentityLevel = 0 | 1 | 2 | 3

export type UserRole = 'guest' | 'user' | 'expert' | 'institution' | 'admin'

export interface User {
  id: string
  email: string
  phone?: string
  emailVerified: boolean
  createdAt: string
  updatedAt: string
  identityLevel: IdentityLevel
  wallets: WalletBinding[]
  did?: string
  kycStatus?: KYCStatus
  kycLevel?: KYCLevel
}

export interface WalletBinding {
  address: string
  chainId: number
  walletType: 'metamask' | 'walletconnect' | 'coinbase' | 'okx'
  isPrimary: boolean
  boundAt: string
}

export type KYCStatus = 'NONE' | 'PENDING' | 'VERIFIED' | 'REJECTED'
export type KYCLevel = 'BASIC' | 'STANDARD' | 'ACCREDITED'

// ============================================================================
// DID Types
// ============================================================================

export type DIDNamespace = 'main' | 'node' | 'user'
export type DIDStatus = 'active' | 'deactivated'
export type NATPRole = 'MAIN' | 'ISSUER' | 'AUDITOR' | 'CUSTODIAN' | 'CREATOR' | 'INVESTOR' | 'EXPERT'

export interface DIDDocument {
  '@context': string[]
  id: string
  controller: string[]
  verificationMethod: VerificationMethod[]
  authentication: string[]
  assertionMethod?: string[]
  keyAgreement?: string[]
  service?: ServiceEndpoint[]
  natp?: NATPExtension
}

export interface VerificationMethod {
  id: string
  type: 'EcdsaSecp256k1VerificationKey2019' | 'JsonWebKey2020' | 'Ed25519VerificationKey2020'
  controller: string
  publicKeyJwk: JsonWebKey
}

export interface ServiceEndpoint {
  id: string
  type: 'NatpSidecar' | 'NatpConsole' | 'NatpAuditApi' | string
  serviceEndpoint: string | {
    internal?: string
    external?: string
  }
}

export interface NATPExtension {
  role: NATPRole
  registeredAt: string
  kybStatus?: 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'REVOKED'
  kycStatus?: KYCStatus
  kycLevel?: KYCLevel
  jurisdictions?: string[]
  walletAddress?: string
  capabilities?: DIDCapability[]
  parentNode?: string
}

export type DIDCapability = 
  | 'TICKET_REQUEST'
  | 'ASSET_VIEW'
  | 'ASSET_INVEST'
  | 'ASSET_INVEST_ACCREDITED'
  | 'AUDIT_ATTEST'
  | 'ASSET_ISSUE'
  | 'ASSET_HOST'
  | 'TICKET_ISSUE'
  | 'TICKET_VERIFY'

export interface DIDListItem {
  did: string
  namespace: DIDNamespace
  identifier: string
  role: NATPRole
  status: DIDStatus
  kybStatus?: string
  capabilities: DIDCapability[]
  createdAt: string
  updatedAt: string
}

export interface DIDResolutionResult {
  didDocument: DIDDocument | null
  didResolutionMetadata: {
    contentType?: string
    retrieved: string
    duration: number
    cached: boolean
    error?: string
    errorMessage?: string
  }
  didDocumentMetadata: {
    created: string
    updated: string
    versionId: string
    deactivated: boolean
    canonicalId?: string
    equivalentId?: string[]
  }
}

// ============================================================================
// API Types
// ============================================================================

export interface ApiError {
  code: string
  message: string
  details?: Record<string, unknown>
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    total: number
    limit: number
    offset: number
    hasMore: boolean
  }
}
