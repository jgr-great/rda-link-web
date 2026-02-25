import type {
  IdentitySummary,
  ServiceEndpoint,
  VerificationMethod,
  DIDDocument,
  DIDCapability,
} from '../types'

export interface DataResponse<T> {
  data: T
}

export interface RegisterRequest {
  email: string
  password: string
}

export interface PasswordLoginRequest {
  username: string
  password: string
}

export interface SIWEMessageRequest {
  address: string
  chain_id?: number
}

export interface SIWELoginRequest {
  message: string
  signature: string
}

export interface RefreshTokenRequest {
  refresh_token: string
}

export interface LoginResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  identity: IdentitySummary
}

export interface SIWEMessageResponse {
  nonce: string
  message: string
  expires_at: string
}

export interface TokenPairResponse {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
}

export interface PatchMeRequest {
  display_name?: string
  email?: string | null
  metadata?: Record<string, unknown>
}

export interface BindDIDRequest {
  did: string
}

export interface DIDRegisterRequest {
  namespace: 'main' | 'node' | 'user'
  publicKeyJwk: JsonWebKey
  signature: string
  signedAt: number
  services?: ServiceEndpoint[]
  natp?: {
    role?: 'MAIN' | 'ISSUER' | 'AUDITOR' | 'CUSTODIAN' | 'CREATOR' | 'INVESTOR'
    jurisdictions?: string[]
    capabilities?: DIDCapability[]
  }
  alias?: string
}

export interface DIDRegisterResponse {
  did: string
  document: DIDDocument
}

export interface DIDListRequest {
  namespace?: 'main' | 'node' | 'user'
  status?: 'pending' | 'confirmed'
  limit?: number
  offset?: number
}

export interface ListDIDsResponse {
  documents: DIDDocument[]
  total: number
  limit: number
  offset: number
}

export interface DIDUpdateRequest {
  addKeys?: VerificationMethod[]
  removeKeys?: string[]
  addServices?: ServiceEndpoint[]
  removeServices?: string[]
  updateNatp?: {
    role?: 'MAIN' | 'ISSUER' | 'AUDITOR' | 'CUSTODIAN' | 'CREATOR' | 'INVESTOR'
    jurisdictions?: string[]
    capabilities?: DIDCapability[]
    kybStatus?: 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'REVOKED'
  }
  signature: string
  signedAt: number
}

export interface DIDUpdateResponse {
  did: string
  document: DIDDocument
}

export interface DIDDeactivateRequest {
  reason?: string
  signature: string
  signedAt: number
}

export interface DIDDeactivateResponse {
  did: string
  deactivated: boolean
}

// Capabilities / KYC / Expert
export interface ApiResponse<T> {
  data: T
}

export interface StartKYCRequest {
  level: 'BASIC' | 'STANDARD' | 'ACCREDITED'
}

export interface StartKYCResponse {
  sessionId: string
  redirectUrl: string
  expiresAt: string
}

export interface KYCStatusResponse {
  status: 'NONE' | 'PENDING' | 'VERIFIED' | 'REJECTED'
  level?: 'BASIC' | 'STANDARD' | 'ACCREDITED'
  verifiedAt?: string
}

export interface ApplyExpertRequest {
  expertType: string
  licenseNumber?: string
}

export interface ExpertStatusResponse {
  status: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED'
  expertType?: string
  approvedAt?: string
}
