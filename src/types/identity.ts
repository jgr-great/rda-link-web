// ─── Scope ──────────────────────────────────────────────────────────
export type ScopeType = 'platform' | 'organization' | 'project'

export interface Scope {
  id: string
  name: string
  slug: string
  type: ScopeType
  description: string
  parent_id: string | null
  created_at: string
  updated_at: string
  children?: Scope[]
}

// ─── Identity Type ──────────────────────────────────────────────────
export type IdentityTypeSource = 'platform' | 'parent' | 'local'

export interface IdentityType {
  id: string
  name: string
  slug: string
  description: string
  is_default: boolean
  allow_self_apply: boolean
  require_approval: boolean
  default_permissions: string[]
  scope_count?: number
  created_at: string
  updated_at: string
}

export interface ScopeIdentityType {
  id: string
  identity_type: IdentityType
  source: IdentityTypeSource
  permissions_customized: boolean
  effective_permissions: string[]
}

// ─── Identity Instance ──────────────────────────────────────────────
export type IdentityInstanceStatus = 'active' | 'pending' | 'rejected' | 'suspended'

export interface IdentityInstance {
  id: string
  account_id: string
  identity_type: IdentityType
  scope: Scope
  status: IdentityInstanceStatus
  permissions: string[]
  is_active: boolean
  created_at: string
  updated_at: string
}

// ─── Application ────────────────────────────────────────────────────
export type ApplicationStatus = 'pending' | 'approved' | 'rejected'

export interface Application {
  id: string
  account_id: string
  account_email: string
  identity_type: IdentityType
  scope: Scope
  status: ApplicationStatus
  created_at: string
  reviewed_at: string | null
  reviewed_by: string | null
}

// ─── Invite ─────────────────────────────────────────────────────────
export interface Invite {
  id: string
  scope: Scope
  identity_type: IdentityType
  token: string
  max_uses: number | null
  used_count: number
  expires_at: string
  created_at: string
  created_by: string
}

export interface InviteValidation {
  scope_name: string
  scope_type: ScopeType
  identity_type_name: string
  identity_type_description: string
  valid: boolean
}

// ─── Scope Member ───────────────────────────────────────────────────
export interface ScopeMember {
  account_id: string
  email: string
  display_name: string
  identity_type_name: string
  identity_type_slug: string
  status: IdentityInstanceStatus
  joined_at: string
}

// ─── Available Identity Type (user-facing) ──────────────────────────
export interface AvailableIdentityType {
  scope: Scope
  identity_types: Pick<IdentityType, 'id' | 'name' | 'slug' | 'description'>[]
}
