import { http, HttpResponse, delay } from 'msw'
import {
  initMockEndorsementRequests,
  mockEndorsementRequests,
  getMockEndorsementVCs,
} from '../data/endorsements'
import type {
  EndorsementRequest,
  EndorsementRequestListItem,
  EndorsementRequestStatus,
  EndorsementCategory,
  CreateEndorsementRequestPayload,
  SubmitEndorsementPayload,
  RequestAdditionalInfoPayload,
} from '@/types/endorsement'

const BASE = '/api/v1'
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

initMockEndorsementRequests()

// ─── Endorsements Handlers ──────────────────────────────────────────────────

export const endorsementsHandlers = [
  // GET /endorsements - list with pagination and filters
  http.get(`${BASE_URL}/endorsements`, async ({ request }) => {
    await delay(400)
    initMockEndorsementRequests()

    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20', 10)
    const statusParam = url.searchParams.get('status')
    const categoryParam = url.searchParams.get('category')
    const assetId = url.searchParams.get('assetId')
    const search = url.searchParams.get('search') || ''

    let items = Array.from(mockEndorsementRequests.values()) as EndorsementRequestListItem[]

    if (statusParam) {
      const statuses = statusParam.split(',') as EndorsementRequestStatus[]
      items = items.filter((r) => statuses.includes(r.status))
    }
    if (categoryParam) {
      const categories = categoryParam.split(',') as EndorsementCategory[]
      items = items.filter((r) => categories.includes(r.category))
    }
    if (assetId) {
      items = items.filter((r) => r.assetId === assetId)
    }
    if (search.trim().length >= 2) {
      const q = search.toLowerCase()
      items = items.filter(
        (r) =>
          r.assetName.toLowerCase().includes(q) ||
          (r.expertName?.toLowerCase().includes(q)) ||
          (r.applicantName?.toLowerCase().includes(q))
      )
    }

    items.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())

    const offset = (page - 1) * pageSize
    const data = items.slice(offset, offset + pageSize)

    return HttpResponse.json({
      data: {
        data,
        pagination: {
          total: items.length,
          limit: pageSize,
          offset,
          hasMore: offset + pageSize < items.length,
        },
      },
    })
  }),

  // GET /endorsements/:id - get detail
  http.get(`${BASE_URL}/endorsements/:id`, async ({ params }) => {
    await delay(300)
    initMockEndorsementRequests()

    const id = decodeURIComponent(params.id as string)
    const request = mockEndorsementRequests.get(id)

    if (!request) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '背书申请不存在' },
        { status: 404 }
      )
    }

    return HttpResponse.json({ data: request })
  }),

  // POST /endorsements - create
  http.post(`${BASE_URL}/endorsements`, async ({ request }) => {
    await delay(500)
    initMockEndorsementRequests()

    const payload = (await request.json()) as CreateEndorsementRequestPayload
    const now = new Date()

    const newRequest: EndorsementRequest = {
      id: `er-${Date.now()}`,
      assetId: payload.assetId,
      assetName: `资产 ${payload.assetId}`,
      category: payload.category,
      level: payload.level,
      status: 'PENDING',
      applicantDid: 'did:natp:node:current-user',
      applicantName: '当前用户机构',
      expertDid: payload.expertDid,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      expectedBy: payload.expectedBy,
      target: {
        type: 'ASSET',
        uri: `natp://current-user/assets/${payload.assetId}`,
      },
      scope: payload.scope,
      timeline: [
        { timestamp: now.toISOString(), event: '提交申请', actor: '当前用户机构' },
      ],
    }

    mockEndorsementRequests.set(newRequest.id, newRequest)
    return HttpResponse.json({ data: newRequest }, { status: 201 })
  }),

  // POST /endorsements/:id/accept
  http.post(`${BASE_URL}/endorsements/:id/accept`, async ({ params }) => {
    await delay(300)
    initMockEndorsementRequests()

    const id = decodeURIComponent(params.id as string)
    const req = mockEndorsementRequests.get(id)
    if (!req) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }

    req.status = 'ACCEPTED'
    req.updatedAt = new Date().toISOString()
    req.timeline.push({
      timestamp: new Date().toISOString(),
      event: '专家接受',
      actor: req.expertName,
    })

    return HttpResponse.json({ data: req })
  }),

  // POST /endorsements/:id/reject
  http.post(`${BASE_URL}/endorsements/:id/reject`, async ({ params, request }) => {
    await delay(300)
    initMockEndorsementRequests()

    const id = decodeURIComponent(params.id as string)
    const req = mockEndorsementRequests.get(id)
    if (!req) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }

    const body = (await request.json()) as { reason?: string }
    req.status = 'REJECTED'
    req.updatedAt = new Date().toISOString()
    req.timeline.push({
      timestamp: new Date().toISOString(),
      event: '专家拒绝',
      actor: req.expertName,
      details: body.reason,
    })

    return HttpResponse.json({ data: req })
  }),

  // POST /endorsements/:id/start-review
  http.post(`${BASE_URL}/endorsements/:id/start-review`, async ({ params }) => {
    await delay(300)
    initMockEndorsementRequests()

    const id = decodeURIComponent(params.id as string)
    const req = mockEndorsementRequests.get(id)
    if (!req) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }

    req.status = 'IN_REVIEW'
    req.updatedAt = new Date().toISOString()
    req.timeline.push({
      timestamp: new Date().toISOString(),
      event: '开始审核',
      actor: req.expertName,
    })

    return HttpResponse.json({ data: req })
  }),

  // POST /endorsements/:id/request-info
  http.post(`${BASE_URL}/endorsements/:id/request-info`, async ({ params, request }) => {
    await delay(300)
    initMockEndorsementRequests()

    const id = decodeURIComponent(params.id as string)
    const payload = (await request.json()) as Omit<RequestAdditionalInfoPayload, 'requestId'>
    const req = mockEndorsementRequests.get(id)
    if (!req) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }

    req.status = 'ADDITIONAL_INFO'
    req.updatedAt = new Date().toISOString()
    req.additionalInfoRequest = {
      requestedAt: new Date().toISOString(),
      message: payload.message,
      requiredItems: payload.requiredItems,
    }
    req.timeline.push({
      timestamp: new Date().toISOString(),
      event: '需补充材料',
      actor: req.expertName,
      details: payload.message,
    })

    return HttpResponse.json({ data: req })
  }),

  // POST /endorsements/:id/submit
  http.post(`${BASE_URL}/endorsements/:id/submit`, async ({ params, request }) => {
    await delay(500)
    initMockEndorsementRequests()

    const id = decodeURIComponent(params.id as string)
    const payload = (await request.json()) as Omit<SubmitEndorsementPayload, 'requestId'>
    const req = mockEndorsementRequests.get(id)
    if (!req) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }

    req.status = 'ISSUED'
    req.updatedAt = new Date().toISOString()
    req.result = {
      conclusion: payload.conclusion,
      summary: payload.summary,
      findings: payload.findings,
      recommendations: payload.recommendations,
      limitations: payload.limitations,
    }
    req.manifestRoot = '0x' + Array(64).fill('0').map(() => Math.floor(Math.random() * 16).toString(16)).join('')
    req.timeline.push({
      timestamp: new Date().toISOString(),
      event: '背书签发',
      actor: req.expertName,
    })

    return HttpResponse.json({ data: req })
  }),

  // GET /assets/:assetId/endorsements
  http.get(`${BASE_URL}/assets/:assetId/endorsements`, async ({ params }) => {
    await delay(300)
    const assetId = decodeURIComponent(params.assetId as string)
    const vcs = getMockEndorsementVCs(assetId)
    return HttpResponse.json({ data: vcs })
  }),

  // POST /endorsements/:id/cancel
  http.post(`${BASE_URL}/endorsements/:id/cancel`, async ({ params }) => {
    await delay(300)
    initMockEndorsementRequests()

    const id = decodeURIComponent(params.id as string)
    const req = mockEndorsementRequests.get(id)
    if (!req) {
      return HttpResponse.json({ code: 'NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }

    req.status = 'CANCELLED'
    req.updatedAt = new Date().toISOString()
    req.timeline.push({
      timestamp: new Date().toISOString(),
      event: '已取消',
      actor: req.applicantName,
    })

    return HttpResponse.json({ data: req })
  }),
]
