import { http, HttpResponse, delay } from 'msw'
import {
  initMockIdentityData,
  mockIdentityTypes,
  mockScopes,
  mockRoles,
  mockRolePermissions,
  mockApplications,
  mockInvites,
  mockMembers,
  mockIdentityApplications,
  buildScopeList,
  getRolePermissions,
} from '../data/identity'
import { mockAssets, initMockAssets } from '../data/assets'

const BASE = '/api/v1'
// Use full URL for Node tests (no document/origin); relative works in browser
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

initMockIdentityData()

// ─── Platform Identity Types ─────────────────────────────────────────

const identityTypeHandlers = [
  http.get(`${BASE_URL}/admin/identity-types`, async () => {
    await delay(200)
    const items = Array.from(mockIdentityTypes.values())
    return HttpResponse.json({ data: { items, total: items.length } })
  }),

  http.get(`${BASE_URL}/admin/identity-types/:id`, async ({ params }) => {
    await delay(150)
    const id = params.id as string
    const item = mockIdentityTypes.get(id)
    if (!item) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    return HttpResponse.json({ data: item })
  }),

  http.post(`${BASE_URL}/admin/identity-types`, async ({ request }) => {
    await delay(400)
    const body = await request.json() as Record<string, unknown>
    const slug = body.id as string
    const newType = {
      id: slug,
      name: body.name as string,
      slug,
      description: (body.description as string) || '',
      is_default: (body.is_default as boolean) ?? false,
      is_system: false,
      allow_self_apply: (body.allow_self_apply as boolean) ?? false,
      require_approval: (body.require_approval as boolean) ?? false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
    if (newType.is_default) {
      mockIdentityTypes.forEach((t) => { t.is_default = false })
    }
    mockIdentityTypes.set(slug, newType)
    return HttpResponse.json({ data: newType }, { status: 201 })
  }),

  http.patch(`${BASE_URL}/admin/identity-types/:id`, async ({ params, request }) => {
    await delay(300)
    const id = params.id as string
    const existing = mockIdentityTypes.get(id)
    if (!existing) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    const body = await request.json() as Record<string, unknown>
    if (body.is_default) {
      mockIdentityTypes.forEach((t) => { t.is_default = false })
    }
    const updated = { ...existing, ...body, updated_at: new Date().toISOString() }
    mockIdentityTypes.set(id, updated)
    return HttpResponse.json({ data: updated })
  }),

  http.delete(`${BASE_URL}/admin/identity-types/:id`, async ({ params }) => {
    await delay(200)
    mockIdentityTypes.delete(params.id as string)
    return new HttpResponse(null, { status: 204 })
  }),
]

// ─── Scopes ──────────────────────────────────────────────────────────

const scopeHandlers = [
  http.get(`${BASE_URL}/admin/authz/scopes`, async () => {
    await delay(200)
    return HttpResponse.json({ data: buildScopeList() })
  }),

  http.get(`${BASE_URL}/admin/authz/scopes/:id`, async ({ params }) => {
    await delay(150)
    initMockAssets()
    const id = params.id as string
    const scope = mockScopes.get(id)
    if (!scope) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    const children = Array.from(mockScopes.values())
      .filter((s) => s.parent_id === id)
      .map((child) => {
        const assets_count =
          child.type === 'project'
            ? Array.from(mockAssets.values()).filter((a) => a.projectId === child.id).length
            : undefined
        return {
          ...child,
          members_count: (mockMembers.get(child.id) || []).length,
          roles_count: Array.from(mockRoles.values()).filter((r) => r.scope_id === child.id).length,
          assets_count,
        }
      })
    return HttpResponse.json({ data: { ...scope, children } })
  }),

  http.post(`${BASE_URL}/admin/authz/scopes`, async ({ request }) => {
    await delay(400)
    const body = await request.json() as Record<string, unknown>
    const id = `scope-${body.type}-${Date.now()}`
    const newScope = {
      id,
      name: body.name as string,
      slug: body.slug as string,
      type: body.type as 'organization' | 'project',
      description: body.description as string,
      parent_id: body.parent_id as string,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      children: [],
    }
    mockScopes.set(id, newScope)
    return HttpResponse.json({ data: newScope }, { status: 201 })
  }),

  http.patch(`${BASE_URL}/admin/authz/scopes/:id`, async ({ params, request }) => {
    await delay(300)
    const id = params.id as string
    const existing = mockScopes.get(id)
    if (!existing) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    const body = await request.json() as Record<string, unknown>
    const updated = { ...existing, ...body, updated_at: new Date().toISOString() }
    mockScopes.set(id, updated)
    return HttpResponse.json({ data: updated })
  }),

  http.delete(`${BASE_URL}/admin/authz/scopes/:id`, async ({ params }) => {
    await delay(200)
    mockScopes.delete(params.id as string)
    return new HttpResponse(null, { status: 204 })
  }),
]

// ─── Roles ────────────────────────────────────────────────────────────

const roleHandlers = [
  http.get(`${BASE_URL}/admin/authz/scopes/:scopeId/roles`, async ({ params }) => {
    await delay(200)
    const scopeId = params.scopeId as string
    const roles = Array.from(mockRoles.values()).filter((r) => r.scope_id === scopeId)
    return HttpResponse.json({ data: roles })
  }),

  http.post(`${BASE_URL}/admin/authz/scopes/:scopeId/roles`, async ({ params, request }) => {
    await delay(400)
    const scopeId = params.scopeId as string
    const body = await request.json() as Record<string, unknown>
    const id = `role-${Date.now()}`
    const newRole = {
      id,
      scope_id: scopeId,
      name: body.name as string,
    }
    mockRoles.set(id, newRole)
    mockRolePermissions.set(id, [])
    return HttpResponse.json({ data: newRole }, { status: 201 })
  }),

  http.get(`${BASE_URL}/admin/authz/roles/:roleId`, async ({ params }) => {
    await delay(150)
    const roleId = params.roleId as string
    const role = mockRoles.get(roleId)
    if (!role) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    return HttpResponse.json({ data: role })
  }),

  http.patch(`${BASE_URL}/admin/authz/roles/:roleId`, async ({ params, request }) => {
    await delay(300)
    const roleId = params.roleId as string
    const existing = mockRoles.get(roleId)
    if (!existing) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    const body = await request.json() as Record<string, unknown>
    const updated = { ...existing, ...body }
    mockRoles.set(roleId, updated)
    return HttpResponse.json({ data: updated })
  }),

  http.delete(`${BASE_URL}/admin/authz/roles/:roleId`, async ({ params }) => {
    await delay(200)
    const roleId = params.roleId as string
    mockRoles.delete(roleId)
    mockRolePermissions.delete(roleId)
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(`${BASE_URL}/admin/authz/roles/:roleId/permissions`, async ({ params }) => {
    await delay(150)
    const roleId = params.roleId as string
    const perms = getRolePermissions(roleId)
    return HttpResponse.json({ data: perms })
  }),

  http.put(`${BASE_URL}/admin/authz/roles/:roleId/permissions`, async ({ params, request }) => {
    await delay(300)
    const roleId = params.roleId as string
    const body = await request.json() as { keys: string[] }
    mockRolePermissions.set(roleId, body.keys || [])
    return new HttpResponse(null, { status: 204 })
  }),
]

// ─── User-Role Bindings ──────────────────────────────────────────────

const userRoleHandlers = [
  http.get(`${BASE_URL}/admin/authz/scopes/:scopeId/users/:userId/roles`, async ({ params }) => {
    await delay(200)
    const scopeId = params.scopeId as string
    const userId = params.userId as string
    const members = mockMembers.get(scopeId) || []
    const member = members.find((m) => m.account_id === userId)
    if (!member) return HttpResponse.json({ data: [] })
    const scopeRoles = Array.from(mockRoles.values()).filter((r) => r.scope_id === scopeId)
    const userRoles = scopeRoles.filter((r) => member.roles.includes(r.name))
    return HttpResponse.json({ data: userRoles })
  }),

  http.post(`${BASE_URL}/admin/authz/scopes/:scopeId/users/:userId/roles`, async ({ params, request }) => {
    await delay(300)
    const scopeId = params.scopeId as string
    const userId = params.userId as string
    const body = await request.json() as { role_id: string }
    const role = mockRoles.get(body.role_id)
    if (!role || role.scope_id !== scopeId) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: 'Role not found' }, { status: 404 })
    }
    let members = mockMembers.get(scopeId) || []
    let member = members.find((m) => m.account_id === userId)
    if (!member) {
      member = {
        account_id: userId,
        email: `${userId}@example.com`,
        display_name: userId,
        roles: [],
        joined_at: new Date().toISOString(),
      }
      members = [...members, member]
      mockMembers.set(scopeId, members)
    }
    if (!member.roles.includes(role.name)) {
      member.roles = [...member.roles, role.name]
    }
    return new HttpResponse(null, { status: 204 })
  }),

  http.delete(`${BASE_URL}/admin/authz/scopes/:scopeId/users/:userId/roles/:roleId`, async ({ params }) => {
    await delay(200)
    const scopeId = params.scopeId as string
    const userId = params.userId as string
    const roleId = params.roleId as string
    const role = mockRoles.get(roleId)
    if (!role) return new HttpResponse(null, { status: 204 })
    const members = mockMembers.get(scopeId) || []
    const member = members.find((m) => m.account_id === userId)
    if (member) {
      member.roles = member.roles.filter((r) => r !== role.name)
    }
    return new HttpResponse(null, { status: 204 })
  }),
]

// ─── Members ─────────────────────────────────────────────────────────

const memberHandlers = [
  http.get(`${BASE_URL}/admin/authz/scopes/:scopeId/members`, async ({ params }) => {
    await delay(200)
    return HttpResponse.json({ data: mockMembers.get(params.scopeId as string) || [] })
  }),

  http.delete(`${BASE_URL}/admin/authz/scopes/:scopeId/members/:accountId`, async ({ params }) => {
    await delay(200)
    const scopeId = params.scopeId as string
    const accountId = params.accountId as string
    const list = (mockMembers.get(scopeId) || []).filter((m) => m.account_id !== accountId)
    mockMembers.set(scopeId, list)
    return new HttpResponse(null, { status: 204 })
  }),
]

// ─── Invites ─────────────────────────────────────────────────────────

const inviteHandlers = [
  http.get(`${BASE_URL}/admin/scopes/:scopeId/invites`, async ({ params }) => {
    await delay(200)
    const scopeId = params.scopeId as string
    const invites = Array.from(mockInvites.values()).filter((i) => i.scope.id === scopeId)
    return HttpResponse.json({ data: invites })
  }),

  http.post(`${BASE_URL}/admin/scopes/:scopeId/invites`, async ({ params, request }) => {
    await delay(400)
    const scopeId = params.scopeId as string
    const body = await request.json() as Record<string, unknown>
    const scope = mockScopes.get(scopeId)
    if (!scope) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Scope not found' }, { status: 404 })

    const roleId = body.role_id as string
    const role = mockRoles.get(roleId)
    if (!role || role.scope_id !== scopeId) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: 'Role not found' }, { status: 404 })
    }

    const id = `inv-${Date.now()}`
    const token = `INV-${scope.slug.toUpperCase()}-${role.name.toUpperCase().replace(/\s/g, '-')}-${Date.now().toString(36).toUpperCase()}`
    const invite = {
      id,
      scope,
      role,
      token,
      max_uses: (body.max_uses as number | null) ?? null,
      used_count: 0,
      expires_at: new Date(Date.now() + (body.expires_in_days as number) * 86_400_000).toISOString(),
      created_at: new Date().toISOString(),
      created_by: 'admin@example.com',
    }
    mockInvites.set(id, invite)
    return HttpResponse.json({ data: invite }, { status: 201 })
  }),

  http.delete(`${BASE_URL}/admin/invites/:id`, async ({ params }) => {
    await delay(200)
    mockInvites.delete(params.id as string)
    return new HttpResponse(null, { status: 204 })
  }),
]

// ─── Applications ────────────────────────────────────────────────────

const applicationHandlers = [
  http.get(`${BASE_URL}/admin/applications`, async ({ request }) => {
    await delay(200)
    const url = new URL(request.url)
    const scopeId = url.searchParams.get('scope_id')
    const status = url.searchParams.get('status')
    let apps = Array.from(mockApplications.values())
    if (scopeId) apps = apps.filter((a) => a.scope.id === scopeId)
    if (status) apps = apps.filter((a) => a.status === status)
    apps.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    return HttpResponse.json({ data: apps })
  }),

  http.patch(`${BASE_URL}/admin/applications/:id`, async ({ params, request }) => {
    await delay(400)
    const id = params.id as string
    const app = mockApplications.get(id)
    if (!app) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    const body = await request.json() as { action: 'approve' | 'reject' }
    mockApplications.set(id, {
      ...app,
      status: body.action === 'approve' ? 'approved' : 'rejected',
      reviewed_at: new Date().toISOString(),
      reviewed_by: 'admin@example.com',
    })
    return new HttpResponse(null, { status: 204 })
  }),
]

// ─── Identity Applications (platform-level) ─────────────────────────

const identityApplicationHandlers = [
  http.get(`${BASE_URL}/admin/identity-applications`, async ({ request }) => {
    await delay(200)
    const url = new URL(request.url)
    const status = url.searchParams.get('status')
    let apps = Array.from(mockIdentityApplications.values())
    if (status) apps = apps.filter((a) => a.status === status)
    apps.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    return HttpResponse.json({ data: { items: apps, total: apps.length } })
  }),

  http.get(`${BASE_URL}/admin/identity-applications/:id`, async ({ params }) => {
    await delay(150)
    const id = params.id as string
    const app = mockIdentityApplications.get(id)
    if (!app) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    return HttpResponse.json({ data: app })
  }),

  http.patch(`${BASE_URL}/admin/identity-applications/:id`, async ({ params, request }) => {
    await delay(400)
    const id = params.id as string
    const app = mockIdentityApplications.get(id)
    if (!app) return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 })
    if (app.status !== 'PENDING') {
      return HttpResponse.json({ code: 'CONFLICT', message: 'Application not in pending status' }, { status: 409 })
    }
    const body = await request.json() as { action: 'approve' | 'reject'; comment?: string }
    const updated = {
      ...app,
      status: body.action === 'approve' ? 'APPROVED' as const : 'REJECTED' as const,
      review_comment: body.comment,
      reviewer_id: 'admin',
      reviewed_at: new Date().toISOString(),
    }
    mockIdentityApplications.set(id, updated)
    return HttpResponse.json({ data: updated })
  }),
]

export const adminHandlers = [
  ...identityTypeHandlers,
  ...scopeHandlers,
  ...roleHandlers,
  ...userRoleHandlers,
  ...memberHandlers,
  ...inviteHandlers,
  ...applicationHandlers,
  ...identityApplicationHandlers,
]
