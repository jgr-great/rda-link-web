import type { IdentityResponse } from '@/types'
import type {
  Scope,
  IdentityType,
  Role,
  Permission,
  Application,
  Invite,
  ScopeMember,
  AvailableRole,
  InviteValidation,
  MyScopeInfo,
  IdentityApplication,
} from '@/types/identity'

// ─── Seed timestamps ─────────────────────────────────────────────────
const now = new Date()
const ts = (daysAgo: number) =>
  new Date(now.getTime() - daysAgo * 86_400_000).toISOString()

// ─── Scopes ──────────────────────────────────────────────────────────
export const mockScopes: Map<string, Scope> = new Map()

const platformScope: Scope = {
  id: 'scope-platform',
  name: '全局',
  slug: 'platform',
  type: 'platform',
  description: '平台级全局 Scope',
  parent_id: null,
  created_at: ts(90),
  updated_at: ts(10),
}

const orgScope: Scope = {
  id: 'scope-org-acme',
  name: 'Acme Corp',
  slug: 'acme',
  type: 'organization',
  description: '示例组织 - Acme Corp',
  parent_id: 'scope-platform',
  created_at: ts(60),
  updated_at: ts(5),
}

const projScope: Scope = {
  id: 'scope-proj-alpha',
  name: 'Project Alpha',
  slug: 'alpha',
  type: 'project',
  description: '示例项目 - Alpha',
  parent_id: 'scope-org-acme',
  created_at: ts(30),
  updated_at: ts(2),
}

export function buildScopeTree(): Scope[] {
  return [{
    ...platformScope,
    children: [{
      ...orgScope,
      children: [{ ...projScope, children: [] }],
    }],
  }]
}

/** 扁平化 Scope 列表，供 admin list 使用 */
export function buildScopeList(): Scope[] {
  return Array.from(mockScopes.values())
}

// ─── Platform Identity Types ─────────────────────────────────────────
export const mockIdentityTypes: Map<string, IdentityType> = new Map()

const defaultUser: IdentityType = {
  id: 'default-user',
  name: '普通用户',
  slug: 'default-user',
  description: '注册时自动分配的默认身份',
  is_default: true,
  is_system: true,
  allow_self_apply: false,
  require_approval: false,
  created_at: ts(90),
  updated_at: ts(90),
}

const investor: IdentityType = {
  id: 'investor',
  name: '投资者',
  slug: 'investor',
  description: '可查看和申购资产的投资者身份',
  is_default: false,
  is_system: false,
  allow_self_apply: true,
  require_approval: true,
  created_at: ts(80),
  updated_at: ts(20),
}

const issuer: IdentityType = {
  id: 'issuer',
  name: '发行方',
  slug: 'issuer',
  description: '可发行和管理资产的机构身份',
  is_default: false,
  is_system: false,
  allow_self_apply: false,
  require_approval: true,
  created_at: ts(80),
  updated_at: ts(15),
}

const adminType: IdentityType = {
  id: 'admin',
  name: '管理员',
  slug: 'admin',
  description: '平台管理员身份',
  is_default: false,
  is_system: true,
  allow_self_apply: false,
  require_approval: true,
  created_at: ts(90),
  updated_at: ts(90),
}

// ─── Roles (scope-level) ─────────────────────────────────────────────
export const mockRoles: Map<string, Role> = new Map()
export const mockRolePermissions: Map<string, string[]> = new Map()
const roleAllowSelfApply = new Set<string>()

const orgInvestorRole: Role = {
  id: 'role-org-investor',
  scope_id: 'scope-org-acme',
  name: '投资者',
}
const orgAnalystRole: Role = {
  id: 'role-org-analyst',
  scope_id: 'scope-org-acme',
  name: '分析师',
}
const orgAdminRole: Role = {
  id: 'role-org-admin',
  scope_id: 'scope-org-acme',
  name: '管理员',
}
const projInvestorRole: Role = {
  id: 'role-proj-investor',
  scope_id: 'scope-proj-alpha',
  name: '投资者',
}
const projIssuerRole: Role = {
  id: 'role-proj-issuer',
  scope_id: 'scope-proj-alpha',
  name: '发行方',
}
const platformInvestorRole: Role = {
  id: 'role-platform-investor',
  scope_id: 'scope-platform',
  name: '投资者',
}

// ─── Applications ────────────────────────────────────────────────────
export const mockApplications: Map<string, Application> = new Map()

const sampleApps: Application[] = [
  {
    id: 'app-1',
    account_id: 'acc-user1',
    account_email: 'alice@example.com',
    role: orgInvestorRole,
    scope: orgScope,
    status: 'pending',
    created_at: ts(3),
    reviewed_at: null,
    reviewed_by: null,
  },
  {
    id: 'app-2',
    account_id: 'acc-user2',
    account_email: 'bob@example.com',
    role: projIssuerRole,
    scope: projScope,
    status: 'pending',
    created_at: ts(1),
    reviewed_at: null,
    reviewed_by: null,
  },
  {
    id: 'app-3',
    account_id: 'acc-user3',
    account_email: 'charlie@example.com',
    role: platformInvestorRole,
    scope: platformScope,
    status: 'approved',
    created_at: ts(10),
    reviewed_at: ts(8),
    reviewed_by: 'admin@example.com',
  },
  {
    id: 'app-4',
    account_id: 'acc-user4',
    account_email: 'diana@example.com',
    role: orgAnalystRole,
    scope: orgScope,
    status: 'rejected',
    created_at: ts(15),
    reviewed_at: ts(12),
    reviewed_by: 'admin@example.com',
  },
]

// ─── Invites ─────────────────────────────────────────────────────────
export const mockInvites: Map<string, Invite> = new Map()

const sampleInvites: Invite[] = [
  {
    id: 'inv-1',
    scope: orgScope,
    role: orgInvestorRole,
    token: 'INV-ACME-INVESTOR-2026',
    max_uses: 50,
    used_count: 12,
    expires_at: new Date(now.getTime() + 30 * 86_400_000).toISOString(),
    created_at: ts(10),
    created_by: 'admin@example.com',
  },
  {
    id: 'inv-2',
    scope: projScope,
    role: projIssuerRole,
    token: 'INV-ALPHA-ISSUER-2026',
    max_uses: null,
    used_count: 3,
    expires_at: new Date(now.getTime() + 7 * 86_400_000).toISOString(),
    created_at: ts(5),
    created_by: 'admin@example.com',
  },
]

// ─── Members ─────────────────────────────────────────────────────────
export const mockMembers: Map<string, ScopeMember[]> = new Map()

const orgMembers: ScopeMember[] = [
  {
    account_id: 'acc-current',
    email: 'me@example.com',
    display_name: '当前用户',
    roles: ['投资者'],
    joined_at: ts(30),
  },
  {
    account_id: 'acc-user1',
    email: 'alice@example.com',
    display_name: 'Alice Wang',
    roles: ['投资者'],
    joined_at: ts(20),
  },
  {
    account_id: 'acc-user5',
    email: 'eve@example.com',
    display_name: 'Eve Li',
    roles: ['分析师'],
    joined_at: ts(15),
  },
]

const projMembers: ScopeMember[] = [
  {
    account_id: 'acc-current',
    email: 'me@example.com',
    display_name: '当前用户',
    roles: ['投资者'],
    joined_at: ts(30),
  },
]

const platformMembers: ScopeMember[] = [
  {
    account_id: 'acc-current',
    email: 'me@example.com',
    display_name: '当前用户',
    roles: ['普通用户'],
    joined_at: ts(90),
  },
]

// ─── Init ────────────────────────────────────────────────────────────
let _initialized = false

// ─── Identity Applications (platform-level) ─────────────────────────
export const mockIdentityApplications: Map<string, IdentityApplication> = new Map()

const sampleIdentityApps: IdentityApplication[] = [
  {
    id: 'ia-1',
    account_id: 'acc-user1',
    identity_type_id: 'investor',
    status: 'PENDING',
    reason: '希望参与资产投资',
    created_at: ts(2),
    reviewed_at: null,
  },
  {
    id: 'ia-2',
    account_id: 'acc-user2',
    identity_type_id: 'issuer',
    status: 'PENDING',
    reason: '我们是一家资产管理公司',
    created_at: ts(1),
    reviewed_at: null,
  },
  {
    id: 'ia-3',
    account_id: 'acc-user3',
    identity_type_id: 'investor',
    status: 'APPROVED',
    reason: '个人投资者',
    reviewer_id: 'admin',
    review_comment: '审批通过',
    created_at: ts(10),
    reviewed_at: ts(8),
  },
]

// ─── Current User (identity/me) ──────────────────────────────────────

export let mockCurrentIdentity: IdentityResponse = {
  id: 'ident-current',
  account_id: 'acc-current',
  type: 'USER',
  type_name: '普通用户',
  is_default: true,
  display_name: '当前用户',
  email: 'me@example.com',
  created_at: ts(90),
  updated_at: ts(90),
}

export let mockBoundDid: string | null = null

export function setMockBoundDid(did: string | null) {
  mockBoundDid = did
}

export const mockIdentities: IdentityResponse[] = [
  mockCurrentIdentity,
  {
    id: 'ident-2',
    account_id: 'acc-current',
    type: 'OPERATOR',
    type_name: '运营者',
    is_default: false,
    display_name: '运营身份',
    email: 'me@example.com',
    created_at: ts(60),
    updated_at: ts(60),
  },
]

/** Reset mock state for tests. Clears all data and allows re-init. */
export function resetMockIdentityData() {
  _initialized = false
  mockScopes.clear()
  mockCurrentIdentity = {
    id: 'ident-current',
    account_id: 'acc-current',
    type: 'USER',
    type_name: '普通用户',
    is_default: true,
    display_name: '当前用户',
    email: 'me@example.com',
    created_at: ts(90),
    updated_at: ts(90),
  }
  mockBoundDid = null
  mockIdentityTypes.clear()
  mockRoles.clear()
  mockRolePermissions.clear()
  mockApplications.clear()
  mockInvites.clear()
  mockMembers.clear()
  mockIdentityApplications.clear()
  roleAllowSelfApply.clear()
}

export function initMockIdentityData() {
  if (_initialized) return
  _initialized = true

  mockScopes.set(platformScope.id, platformScope)
  mockScopes.set(orgScope.id, orgScope)
  mockScopes.set(projScope.id, projScope)

  mockIdentityTypes.set(defaultUser.id, defaultUser)
  mockIdentityTypes.set(investor.id, investor)
  mockIdentityTypes.set(issuer.id, issuer)
  mockIdentityTypes.set(adminType.id, adminType)

  for (const r of [orgInvestorRole, orgAnalystRole, orgAdminRole, projInvestorRole, projIssuerRole, platformInvestorRole]) {
    mockRoles.set(r.id, r)
  }
  mockRolePermissions.set(orgInvestorRole.id, ['asset:view', 'asset:subscribe', 'ticket:request'])
  mockRolePermissions.set(orgAnalystRole.id, ['asset:view', 'report:create'])
  mockRolePermissions.set(orgAdminRole.id, ['*:*'])
  mockRolePermissions.set(projInvestorRole.id, ['asset:view', 'asset:subscribe'])
  mockRolePermissions.set(projIssuerRole.id, ['asset:view', 'asset:issue', 'asset:manage'])
  mockRolePermissions.set(platformInvestorRole.id, ['asset:view', 'asset:subscribe'])

  roleAllowSelfApply.add(orgInvestorRole.id)
  roleAllowSelfApply.add(orgAnalystRole.id)
  roleAllowSelfApply.add(projInvestorRole.id)
  roleAllowSelfApply.add(platformInvestorRole.id)

  sampleApps.forEach((a) => mockApplications.set(a.id, a))
  sampleInvites.forEach((i) => mockInvites.set(i.id, i))
  mockMembers.set('scope-platform', platformMembers)
  mockMembers.set('scope-org-acme', orgMembers)
  mockMembers.set('scope-proj-alpha', projMembers)
  sampleIdentityApps.forEach((a) => mockIdentityApplications.set(a.id, a))
}

const PERM_DESCRIPTIONS: Record<string, string> = {
  'asset:view': '查看资产',
  'asset:subscribe': '申购资产',
  'asset:issue': '发行资产',
  'asset:manage': '管理资产',
  'ticket:request': '申请票据',
  'ticket:issue': '发行票据',
  'report:create': '创建报告',
  'profile:read': '读取资料',
  '*:*': '全部权限',
}

export function getRolePermissions(roleId: string): Permission[] {
  const keys = mockRolePermissions.get(roleId) || []
  return keys.map((key) => ({
    key,
    description: PERM_DESCRIPTIONS[key] ?? key,
  }))
}

export function getAvailableRoles(): AvailableRole[] {
  const scopes = [orgScope, projScope, platformScope]
  return scopes.map((scope) => {
    const roles = Array.from(mockRoles.values())
      .filter((r) => r.scope_id === scope.id && roleAllowSelfApply.has(r.id))
      .map((r) => ({ id: r.id, name: r.name }))
    return { scope, roles }
  }).filter((a) => a.roles.length > 0)
}

export function getMyScopes(accountId: string = 'acc-current'): MyScopeInfo[] {
  const result: MyScopeInfo[] = []
  for (const [scopeId, members] of mockMembers.entries()) {
    const member = members.find((m) => m.account_id === accountId)
    if (member) {
      const scope = mockScopes.get(scopeId)
      if (scope) {
        result.push({ scope, my_roles: member.roles })
      }
    }
  }
  return result
}

export function getInviteValidation(token: string): InviteValidation {
  const invite = Array.from(mockInvites.values()).find((i) => i.token === token)
  if (!invite) {
    return {
      scope_name: '',
      scope_type: 'platform',
      role_name: '',
      role_description: '',
      valid: false,
    }
  }
  return {
    scope_name: invite.scope.name,
    scope_type: invite.scope.type,
    role_name: invite.role.name,
    role_description: `${invite.role.name} 角色`,
    valid: true,
  }
}
