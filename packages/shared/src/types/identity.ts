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
  children?: ScopeChild[]
}

export interface ScopeChild extends Scope {
  members_count?: number
  roles_count?: number
  assets_count?: number
}

// ─── Identity Type (platform-level, "who you are") ──────────────────
export interface IdentityType {
  id: string
  name: string
  slug: string
  description: string
  is_default: boolean
  is_system: boolean
  allow_self_apply: boolean
  require_approval: boolean
  created_at: string
  updated_at: string
}

// ─── Role (scope-level, "what you can do") ──────────────────────────
export interface Role {
  id: string
  scope_id: string
  name: string
}

export interface Permission {
  key: string
  description: string
}

// ─── Identity Application (platform-level) ──────────────────────────
export type IdentityApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface IdentityApplication {
  id: string
  account_id: string
  identity_type_id: string
  status: IdentityApplicationStatus
  reason?: string
  review_comment?: string
  reviewer_id?: string
  created_at: string
  reviewed_at: string | null
}

export interface ApplyIdentityRequest {
  identity_type_id: string
  reason?: string
}

export interface ReviewIdentityApplicationRequest {
  action: 'approve' | 'reject'
  comment?: string
}

// ─── Application (role in scope) ────────────────────────────────────
export type ApplicationStatus = 'pending' | 'approved' | 'rejected'

export interface Application {
  id: string
  account_id: string
  account_email: string
  role: Role
  scope: Scope
  status: ApplicationStatus
  created_at: string
  reviewed_at: string | null
  reviewed_by: string | null
}

// ─── Invite (role in scope) ─────────────────────────────────────────
export interface Invite {
  id: string
  scope: Scope
  role: Role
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
  role_name: string
  role_description: string
  valid: boolean
}

// ─── Scope Member ───────────────────────────────────────────────────
export interface ScopeMember {
  account_id: string
  email: string
  display_name: string
  roles: string[]
  joined_at: string
}

// ─── Available Role (user-facing) ───────────────────────────────────
export interface AvailableRole {
  scope: Scope
  roles: Pick<Role, 'id' | 'name'>[]
}

// ─── My Scope (user-facing) ─────────────────────────────────────────
export interface MyScopeInfo {
  scope: Scope
  my_roles: string[]
}
