import type { 
  User, 
  DIDDocument, 
  DIDCapability,
  KYCStatus,
  KYCLevel,
  VerificationMethod,
  ServiceEndpoint,
} from '@/types'

// ============================================================================
// 通用响应
// ============================================================================

export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
}

export interface PaginatedRequest {
  limit?: number
  offset?: number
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

// ============================================================================
// Auth API
// ============================================================================

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  user: User
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface RegisterRequest {
  email: string
  password: string
  code?: string // 验证码
}

export interface SendCodeRequest {
  email: string
  type: 'register' | 'login' | 'reset'
}

// ============================================================================
// Wallet API
// ============================================================================

export interface WalletNonceResponse {
  nonce: string
  message: string
  expiresAt: string
}

export interface WalletBindRequest {
  address: string
  signature: string
  nonce: string
}

export interface WalletCheckDIDResponse {
  hasDID: boolean
  did?: string
  didDocument?: DIDDocument
}

// ============================================================================
// DID API
// ============================================================================

export interface DIDRegisterRequest {
  namespace: 'main' | 'node' | 'user'
  publicKeyJwk: JsonWebKey
  signature: string
  signedAt: number // Unix timestamp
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

export interface DIDListRequest extends PaginatedRequest {
  namespace?: 'main' | 'node' | 'user'
  status?: 'active' | 'deactivated'
  role?: string
  search?: string
}

export interface DIDUpdateRequest {
  addKeys?: VerificationMethod[]
  removeKeys?: string[] // Key fragment IDs (e.g., "key-2")
  addServices?: ServiceEndpoint[]
  removeServices?: string[] // Service fragment IDs (e.g., "sidecar-1")
  updateNatp?: {
    role?: 'MAIN' | 'ISSUER' | 'AUDITOR' | 'CUSTODIAN' | 'CREATOR' | 'INVESTOR'
    jurisdictions?: string[]
    capabilities?: DIDCapability[]
    kybStatus?: 'PENDING' | 'VERIFIED' | 'SUSPENDED' | 'REVOKED'
  }
  signature: string
  signedAt: number // Unix timestamp
}

export interface DIDDeactivateRequest {
  reason?: string // Optional reason for deactivation
  signature: string
  signedAt: number // Unix timestamp
}

export interface DIDHistoryItem {
  versionId: string
  timestamp: string
  action: 'create' | 'update' | 'deactivate'
  changes: string[]
  txHash?: string
}

// ============================================================================
// Capabilities API
// ============================================================================

export interface StartKYCRequest {
  level: KYCLevel
  redirectUrl?: string
}

export interface StartKYCResponse {
  sessionId: string
  redirectUrl: string
  expiresAt: string
}

export interface KYCStatusResponse {
  status: KYCStatus
  level?: KYCLevel
  verifiedAt?: string
  rejectionReason?: string
}

export interface ApplyExpertRequest {
  expertType: 'LEGAL' | 'FINANCIAL' | 'TECHNICAL' | 'VALUATION'
  licenseNumber: string
  licensePhoto?: string // base64 or URL
  description?: string
}

export interface ExpertStatusResponse {
  status: 'NONE' | 'PENDING' | 'APPROVED' | 'REJECTED'
  expertType?: string
  approvedAt?: string
  rejectionReason?: string
}
