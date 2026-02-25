import { describe, it, expect, beforeEach } from 'vitest'
import {
  resetMockIdentityData,
  initMockIdentityData,
  mockScopes,
  mockRoles,
  mockInvites,
  mockMembers,
  mockApplications,
  buildScopeTree,
  getAvailableRoles,
  getInviteValidation,
  getRolePermissions,
} from './identity'

describe('mock identity data', () => {
  beforeEach(() => {
    resetMockIdentityData()
    initMockIdentityData()
  })

  it('has scope tree with platform, org, project', () => {
    const tree = buildScopeTree()
    expect(tree).toHaveLength(1)
    expect(tree[0].name).toBe('全局')
    expect(tree[0].type).toBe('platform')
    expect(tree[0].children).toHaveLength(1)
    expect(tree[0].children![0].name).toBe('Acme Corp')
    expect(tree[0].children![0].children).toHaveLength(1)
    expect(tree[0].children![0].children![0].name).toBe('Project Alpha')
  })

  it('has roles per scope', () => {
    const orgRoles = Array.from(mockRoles.values()).filter((r) => r.scope_id === 'scope-org-acme')
    expect(orgRoles.length).toBeGreaterThan(0)
    expect(orgRoles.some((r) => r.name === '投资者')).toBe(true)
  })

  it('has invites with role', () => {
    const invites = Array.from(mockInvites.values())
    expect(invites.length).toBeGreaterThan(0)
    expect(invites[0]).toMatchObject({
      scope: expect.any(Object),
      role: expect.objectContaining({ id: expect.any(String), name: expect.any(String) }),
      token: expect.any(String),
    })
  })

  it('has members with roles array', () => {
    const orgMembers = mockMembers.get('scope-org-acme') || []
    expect(orgMembers.length).toBeGreaterThan(0)
    expect(orgMembers[0]).toMatchObject({
      account_id: expect.any(String),
      email: expect.any(String),
      roles: expect.any(Array),
    })
  })

  it('getAvailableRoles returns scopes with self-apply roles', () => {
    const available = getAvailableRoles()
    expect(available.length).toBeGreaterThan(0)
    available.forEach((a) => {
      expect(a.scope).toBeDefined()
      expect(a.roles).toBeInstanceOf(Array)
    })
  })

  it('getInviteValidation returns valid for known token', () => {
    const validation = getInviteValidation('INV-ACME-INVESTOR-2026')
    expect(validation.valid).toBe(true)
    expect(validation.scope_name).toBe('Acme Corp')
    expect(validation.role_name).toBe('投资者')
  })

  it('getInviteValidation returns invalid for unknown token', () => {
    const validation = getInviteValidation('INV-UNKNOWN-XXX')
    expect(validation.valid).toBe(false)
  })

  it('getRolePermissions returns permissions for role', () => {
    const perms = getRolePermissions('role-org-investor')
    expect(perms).toBeInstanceOf(Array)
    expect(perms.some((p) => p.key === 'asset:view')).toBe(true)
  })

  it('applications have role and scope', () => {
    const apps = Array.from(mockApplications.values())
    expect(apps.length).toBeGreaterThan(0)
    apps.forEach((app) => {
      expect(app.role).toBeDefined()
      expect(app.scope).toBeDefined()
    })
  })

  it('reset clears all data', () => {
    expect(mockScopes.size).toBeGreaterThan(0)
    resetMockIdentityData()
    expect(mockScopes.size).toBe(0)
    expect(mockRoles.size).toBe(0)
  })
})
