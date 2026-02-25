export type IdentityLevel = 0 | 1 | 2 | 3

export type UserRole = 'guest' | 'user' | 'expert' | 'institution' | 'admin'

export type KYCStatus = 'NONE' | 'PENDING' | 'VERIFIED' | 'REJECTED'
export type KYCLevel = 'BASIC' | 'STANDARD' | 'ACCREDITED'

export interface IdentitySummary {
  id: string
  type: string
  subject: string
  display_name: string
  did: string | null
  email?: string
  kycStatus?: KYCStatus
  kycLevel?: KYCLevel
}

export interface IdentityResponse {
  id: string
  account_id: string
  type: string
  type_name?: string
  is_default: boolean
  display_name: string
  email: string | null
  created_at: string
  updated_at: string
}

export interface AccountResponse {
  id: string
  subject: string
  status: string
  did: string | null
  has_did: boolean
  created_at: string
  updated_at: string
  last_login_at: string | null
}

export interface SessionItem {
  id: string
  identity_id: string
  provider: string
  user_agent: string
  ip_address: string
  created_at: string
  last_active_at: string
  refresh_until: string
}

export type DIDNamespace = 'main' | 'node' | 'user'
export type DIDStatus = 'active' | 'deactivated'
export type NATPRole = 'MAIN' | 'ISSUER' | 'AUDITOR' | 'CUSTODIAN' | 'CREATOR' | 'INVESTOR'

export type DIDCapability =
  | 'TICKET_ISSUE'
  | 'TICKET_VERIFY'
  | 'TICKET_REQUEST'
  | 'AUDIT_ATTEST'
  | 'ASSET_HOST'
  | 'ASSET_VIEW'
  | 'ASSET_INVEST'
  | 'ASSET_INVEST_ACCREDITED'
  | 'PAYMENT_RECEIVE'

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
  walletAddress?: string
  kybStatus?: 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'REVOKED'
  jurisdictions?: string[]
  accounts?: string[]
  capabilities?: DIDCapability[]
  parentNode?: string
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

export interface DIDListItem {
  did: string
  namespace: DIDNamespace
  identifier: string
  role: NATPRole
  status: DIDStatus | string
  kybStatus?: string
  capabilities: DIDCapability[]
  createdAt: string
  updatedAt: string
}

export interface LookupByAddressResponse {
  documents: DIDDocument[]
  total: number
  account: string
}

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
