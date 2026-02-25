import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import { setupServer } from 'msw/node'
import { handlers } from './index'
import { resetMockIdentityData, initMockIdentityData } from '../data/identity'

const BASE = 'http://localhost/api/v1'

const server = setupServer(...handlers)

describe('admin MSW handlers', () => {
  beforeAll(() => {
    resetMockIdentityData()
    initMockIdentityData()
    server.listen({ onUnhandledRequest: 'error' })
  })
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())

  describe('GET /admin/authz/scopes', () => {
    it('returns flat scope list', async () => {
      const res = await fetch(`${BASE}/admin/authz/scopes`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toBeInstanceOf(Array)
      expect(json.data.length).toBeGreaterThan(0)
      expect(json.data.some((s: { type: string }) => s.type === 'platform')).toBe(true)
      expect(json.data.some((s: { type: string }) => s.type === 'organization')).toBe(true)
    })
  })

  describe('GET /admin/authz/scopes/:id', () => {
    it('returns scope by id', async () => {
      const res = await fetch(`${BASE}/admin/authz/scopes/scope-org-acme`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toMatchObject({ id: 'scope-org-acme', name: 'Acme Corp', slug: 'acme' })
    })
    it('returns 404 for unknown scope', async () => {
      const res = await fetch(`${BASE}/admin/authz/scopes/scope-unknown`)
      expect(res.status).toBe(404)
    })
  })

  describe('PATCH /admin/authz/scopes/:id', () => {
    it('updates scope name and description', async () => {
      const res = await fetch(`${BASE}/admin/authz/scopes/scope-org-acme`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Acme Updated', description: 'New desc' }),
      })
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data.name).toBe('Acme Updated')
      expect(json.data.description).toBe('New desc')
    })
  })

  describe('DELETE /admin/authz/scopes/:id', () => {
    it('deletes scope', async () => {
      const createRes = await fetch(`${BASE}/admin/authz/scopes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: 'Temp Org',
          slug: 'temp',
          type: 'organization',
          description: 'Temp',
          parent_id: 'scope-platform',
        }),
      })
      expect(createRes.status).toBe(201)
      const { data: created } = await createRes.json()
      const deleteRes = await fetch(`${BASE}/admin/authz/scopes/${created.id}`, { method: 'DELETE' })
      expect(deleteRes.status).toBe(204)
    })
  })

  describe('GET /admin/authz/scopes/:scopeId/roles', () => {
    it('returns roles for scope', async () => {
      const res = await fetch(`${BASE}/admin/authz/scopes/scope-org-acme/roles`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toBeInstanceOf(Array)
      expect(json.data.some((r: { name: string }) => r.name === '投资者')).toBe(true)
    })
  })

  describe('POST /admin/authz/scopes/:scopeId/roles', () => {
    it('creates role', async () => {
      const res = await fetch(`${BASE}/admin/authz/scopes/scope-org-acme/roles`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: '新角色' }),
      })
      expect(res.status).toBe(201)
      const json = await res.json()
      expect(json.data).toMatchObject({ scope_id: 'scope-org-acme', name: '新角色' })
      expect(json.data.id).toBeDefined()
    })
  })

  describe('PATCH /admin/authz/roles/:roleId', () => {
    it('updates role name', async () => {
      const res = await fetch(`${BASE}/admin/authz/roles/role-org-investor`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: '投资者(更新)' }),
      })
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data.name).toBe('投资者(更新)')
    })
  })

  describe('GET /admin/authz/roles/:roleId/permissions', () => {
    it('returns permissions for role', async () => {
      const res = await fetch(`${BASE}/admin/authz/roles/role-org-investor/permissions`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toBeInstanceOf(Array)
      expect(json.data.some((p: { key: string }) => p.key === 'asset:view')).toBe(true)
    })
  })

  describe('PUT /admin/authz/roles/:roleId/permissions', () => {
    it('sets role permissions', async () => {
      const res = await fetch(`${BASE}/admin/authz/roles/role-org-investor/permissions`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ keys: ['asset:view', 'asset:edit'] }),
      })
      expect(res.status).toBe(204)
    })
  })

  describe('GET /admin/authz/scopes/:scopeId/members', () => {
    it('returns members for scope', async () => {
      const res = await fetch(`${BASE}/admin/authz/scopes/scope-org-acme/members`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toBeInstanceOf(Array)
      expect(json.data[0]).toMatchObject({ account_id: expect.any(String), email: expect.any(String), roles: expect.any(Array) })
    })
  })

  describe('GET /admin/scopes/:scopeId/invites', () => {
    it('returns invites for scope', async () => {
      const res = await fetch(`${BASE}/admin/scopes/scope-org-acme/invites`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toBeInstanceOf(Array)
      expect(json.data.some((i: { role: { name: string } }) => i.role?.name === '投资者')).toBe(true)
    })
  })

  describe('POST /admin/scopes/:scopeId/invites', () => {
    it('creates invite with role_id', async () => {
      const res = await fetch(`${BASE}/admin/scopes/scope-org-acme/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role_id: 'role-org-investor',
          expires_in_days: 7,
          max_uses: 10,
        }),
      })
      expect(res.status).toBe(201)
      const json = await res.json()
      expect(json.data).toMatchObject({ scope: expect.any(Object), role: expect.any(Object), token: expect.any(String) })
    })
  })

  describe('GET /admin/applications', () => {
    it('returns applications', async () => {
      const res = await fetch(`${BASE}/admin/applications`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toBeInstanceOf(Array)
      expect(json.data.some((a: { role: { name: string } }) => a.role?.name)).toBe(true)
    })
    it('filters by scope_id', async () => {
      const res = await fetch(`${BASE}/admin/applications?scope_id=scope-org-acme`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data.every((a: { scope: { id: string } }) => a.scope.id === 'scope-org-acme')).toBe(true)
    })
    it('filters by status', async () => {
      const res = await fetch(`${BASE}/admin/applications?status=pending`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data.every((a: { status: string }) => a.status === 'pending')).toBe(true)
    })
  })

  describe('GET /admin/identity-types', () => {
    it('returns identity types', async () => {
      const res = await fetch(`${BASE}/admin/identity-types`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toMatchObject({ items: expect.any(Array), total: expect.any(Number) })
      expect(json.data.items.some((t: { slug: string }) => t.slug === 'default-user')).toBe(true)
    })
  })
})
