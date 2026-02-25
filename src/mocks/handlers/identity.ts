import { http, HttpResponse, delay } from 'msw'
import {
  initMockIdentityData,
  getAvailableRoles,
  getMyScopes,
  getInviteValidation,
  mockIdentityApplications,
  mockCurrentIdentity,
  mockIdentities,
  setMockBoundDid,
} from '../data/identity'
import type { IdentityApplication } from '@/types/identity'

const BASE = '/api/v1'
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

initMockIdentityData()

export const identityHandlers = [
  // ─── Current User ───────────────────────────────────────────────────
  http.get(`${BASE_URL}/identity/me`, async () => {
    await delay(150)
    return HttpResponse.json({ data: mockCurrentIdentity })
  }),

  http.patch(`${BASE_URL}/identity/me`, async ({ request }) => {
    await delay(200)
    const body = await request.json() as { display_name?: string; email?: string | null }
    if (body.display_name !== undefined) mockCurrentIdentity.display_name = body.display_name
    if (body.email !== undefined) mockCurrentIdentity.email = body.email
    mockCurrentIdentity.updated_at = new Date().toISOString()
    return HttpResponse.json({ data: mockCurrentIdentity })
  }),

  http.post(`${BASE_URL}/identity/me/did`, async ({ request }) => {
    await delay(200)
    const body = await request.json() as { did: string }
    setMockBoundDid(body.did)
    return new HttpResponse(null, { status: 204 })
  }),

  http.delete(`${BASE_URL}/identity/me/did`, async () => {
    await delay(200)
    setMockBoundDid(null)
    return new HttpResponse(null, { status: 204 })
  }),

  http.get(`${BASE_URL}/identity/identities`, async () => {
    await delay(200)
    return HttpResponse.json({ data: mockIdentities })
  }),

  // ─── My Scopes ─────────────────────────────────────────────────────
  http.get(`${BASE_URL}/scopes/my`, async () => {
    await delay(200)
    return HttpResponse.json({ data: getMyScopes() })
  }),

  http.get(`${BASE_URL}/scopes/available-roles`, async () => {
    await delay(200)
    return HttpResponse.json({ data: getAvailableRoles() })
  }),

  http.post(`${BASE_URL}/identity/apply`, async ({ request }) => {
    await delay(400)
    const body = await request.json() as { scope_id: string; role_id: string }
    void body
    return new HttpResponse(null, { status: 201 })
  }),

  http.get(`${BASE_URL}/invites/:token`, async ({ params }) => {
    await delay(200)
    const token = params.token as string
    const validation = getInviteValidation(token)
    return HttpResponse.json({ data: validation })
  }),

  // Identity Applications (user-facing)
  http.post(`${BASE_URL}/identity/me/applications`, async ({ request }) => {
    await delay(400)
    const body = await request.json() as { identity_type_id: string; reason?: string }
    const id = `ia-${Date.now()}`
    const app: IdentityApplication = {
      id,
      account_id: 'acc-current',
      identity_type_id: body.identity_type_id,
      status: 'PENDING',
      reason: body.reason,
      created_at: new Date().toISOString(),
      reviewed_at: null,
    }
    mockIdentityApplications.set(id, app)
    return HttpResponse.json({ data: app }, { status: 202 })
  }),

  http.get(`${BASE_URL}/identity/me/applications`, async () => {
    await delay(200)
    const myApps = Array.from(mockIdentityApplications.values())
      .filter((a) => a.account_id === 'acc-current')
    return HttpResponse.json({ data: myApps })
  }),
]
