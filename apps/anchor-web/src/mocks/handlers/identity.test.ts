import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest'
import { setupServer } from 'msw/node'
import { handlers } from './index'
import { resetMockIdentityData, initMockIdentityData } from '../data/identity'

const BASE = 'http://localhost/api/v1'

const server = setupServer(...handlers)

describe('identity MSW handlers', () => {
  beforeAll(() => {
    resetMockIdentityData()
    initMockIdentityData()
    server.listen({ onUnhandledRequest: 'error' })
  })
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())

  describe('GET /scopes/available-roles', () => {
    it('returns available roles by scope', async () => {
      const res = await fetch(`${BASE}/scopes/available-roles`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toBeInstanceOf(Array)
      expect(json.data.length).toBeGreaterThan(0)
      expect(json.data[0]).toMatchObject({
        scope: expect.objectContaining({ id: expect.any(String), name: expect.any(String) }),
        roles: expect.any(Array),
      })
    })
  })

  describe('POST /identity/apply', () => {
    it('accepts role application', async () => {
      const res = await fetch(`${BASE}/identity/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scope_id: 'scope-org-acme', role_id: 'role-org-investor' }),
      })
      expect(res.status).toBe(201)
    })
  })

  describe('GET /identity/me', () => {
    it('returns current user identity', async () => {
      const res = await fetch(`${BASE}/identity/me`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toMatchObject({ account_id: 'acc-current', display_name: expect.any(String) })
    })
  })

  describe('PATCH /identity/me', () => {
    it('updates display name', async () => {
      const res = await fetch(`${BASE}/identity/me`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ display_name: '新名称' }),
      })
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data.display_name).toBe('新名称')
    })
  })

  describe('GET /invites/:token', () => {
    it('returns valid invite validation', async () => {
      const res = await fetch(`${BASE}/invites/INV-ACME-INVESTOR-2026`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data).toMatchObject({
        scope_name: 'Acme Corp',
        role_name: '投资者',
        valid: true,
      })
    })
    it('returns invalid for unknown token', async () => {
      const res = await fetch(`${BASE}/invites/INV-UNKNOWN-XXX`)
      expect(res.status).toBe(200)
      const json = await res.json()
      expect(json.data.valid).toBe(false)
    })
  })
})
