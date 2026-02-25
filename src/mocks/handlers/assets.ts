import { http, HttpResponse, delay } from 'msw'
import {
  initMockAssets,
  initMockRegistrations,
  mockAssets,
  mockRegistrations,
  buildMockManifest,
} from '../data/assets'
import type {
  AssetListItem,
  AssetRegistration,
  AssetRegistrationListItem,
  AssetRegistrationFile,
  AssetStatus,
  AssetType,
  AssetRegistrationStatus,
  CreateAssetRegistrationPayload,
  UpdateAssetRegistrationPayload,
} from '@/types/asset'

const BASE = '/api/v1'
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

initMockAssets()
initMockRegistrations()

// ─── Assets Handlers ───────────────────────────────────────────────────────

export const assetsHandlers = [
  // GET /assets - list
  http.get(`${BASE_URL}/assets`, async ({ request }) => {
    await delay(400)
    initMockAssets()

    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20', 10)
    const statusParam = url.searchParams.get('status')
    const typeParam = url.searchParams.get('type')
    const issuer = url.searchParams.get('issuer')
    const projectId = url.searchParams.get('projectId')
    const search = url.searchParams.get('search') || ''
    const sortBy = url.searchParams.get('sortBy') || 'createdAt'
    const sortOrder = url.searchParams.get('sortOrder') || 'desc'

    let items = Array.from(mockAssets.values()) as AssetListItem[]

    if (statusParam) {
      const statuses = statusParam.split(',') as AssetStatus[]
      items = items.filter((a) => statuses.includes(a.status))
    }
    if (typeParam) {
      const types = typeParam.split(',') as AssetType[]
      items = items.filter((a) => types.includes(a.type))
    }
    if (issuer) {
      items = items.filter((a) => a.issuerDid === issuer)
    }
    if (projectId) {
      items = items.filter((a) => a.projectId === projectId)
    }
    if (search.trim().length >= 2) {
      const q = search.toLowerCase()
      items = items.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          (a.summary?.toLowerCase().includes(q)) ||
          (a.issuerName?.toLowerCase().includes(q)) ||
          (a.projectName?.toLowerCase().includes(q))
      )
    }

    items.sort((a, b) => {
      let aVal: string | number = ''
      let bVal: string | number = ''
      if (sortBy === 'name') {
        aVal = a.name
        bVal = b.name
      } else if (sortBy === 'createdAt' || sortBy === 'updatedAt') {
        aVal = (a[sortBy] || a.createdAt) as string
        bVal = (b[sortBy] || b.createdAt) as string
      }
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0
      return sortOrder === 'asc' ? cmp : -cmp
    })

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

  // GET /assets/:id - get detail
  http.get(`${BASE_URL}/assets/:id`, async ({ params }) => {
    await delay(300)
    initMockAssets()

    const id = decodeURIComponent(params.id as string)
    const asset = mockAssets.get(id)

    if (!asset) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '资产不存在' },
        { status: 404 }
      )
    }

    return HttpResponse.json({ data: asset })
  }),

  // GET /nodes/:did/manifest - get manifest by issuer
  http.get(`${BASE_URL}/nodes/:did/manifest`, async ({ params }) => {
    await delay(350)
    initMockAssets()

    const did = decodeURIComponent(params.did as string)
    const first = Array.from(mockAssets.values()).find((a) => a.issuerDid === did)
    if (!first) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '发行方不存在' },
        { status: 404 }
      )
    }
    const name = first.issuerName || first.issuer?.name || '发行方'
    const manifest = buildMockManifest(did, name)
    return HttpResponse.json({ data: manifest })
  }),

  // ─── Registrations ───────────────────────────────────────────────────────

  // GET /assets/registrations - list
  http.get(`${BASE_URL}/assets/registrations`, async ({ request }) => {
    await delay(400)
    initMockRegistrations()

    const url = new URL(request.url)
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20', 10)
    const statusParam = url.searchParams.get('status')
    const typeParam = url.searchParams.get('type')
    const projectId = url.searchParams.get('projectId')
    const search = url.searchParams.get('search') || ''

    let items = Array.from(mockRegistrations.values()) as AssetRegistrationListItem[]

    if (statusParam) {
      const statuses = statusParam.split(',') as AssetRegistrationStatus[]
      items = items.filter((r) => statuses.includes(r.status))
    }
    if (typeParam) {
      const types = typeParam.split(',') as AssetType[]
      items = items.filter((r) => types.includes(r.type))
    }
    if (projectId) {
      items = items.filter((r) => r.projectId === projectId)
    }
    if (search.trim().length >= 2) {
      const q = search.toLowerCase()
      items = items.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          (r.issuerName?.toLowerCase().includes(q)) ||
          (r.projectName?.toLowerCase().includes(q))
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

  // GET /assets/registrations/:id - get registration detail
  http.get(`${BASE_URL}/assets/registrations/:id`, async ({ params }) => {
    await delay(300)
    initMockRegistrations()

    const id = decodeURIComponent(params.id as string)
    const reg = mockRegistrations.get(id)

    if (!reg) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '资产登记申请不存在' },
        { status: 404 }
      )
    }

    return HttpResponse.json({ data: reg })
  }),

  // POST /assets/registrations - create
  http.post(`${BASE_URL}/assets/registrations`, async ({ request }) => {
    await delay(500)
    initMockRegistrations()

    const payload = (await request.json()) as CreateAssetRegistrationPayload
    const now = new Date()

    const projectNames: Record<string, string> = {
      'scope-proj-alpha': 'Project Alpha',
      'scope-org-acme': 'Acme Corp',
    }
    const newReg: AssetRegistration = {
      id: `reg-${Date.now()}`,
      name: payload.name,
      type: payload.type,
      status: 'DRAFT',
      issuerDid: 'did:natp:node:current-user',
      issuerName: '当前用户机构',
      projectId: payload.projectId,
      projectName: projectNames[payload.projectId] ?? '当前项目',
      filesCount: 0,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      description: payload.description,
      summary: payload.summary,
      estimatedValue: payload.estimatedValue,
      currency: payload.currency,
      files: [],
      timeline: [
        { timestamp: now.toISOString(), event: '创建草稿', actor: '当前用户' },
      ],
    }

    mockRegistrations.set(newReg.id, newReg)
    return HttpResponse.json({ data: newReg }, { status: 201 })
  }),

  // PATCH /assets/registrations/:id - update
  http.patch(`${BASE_URL}/assets/registrations/:id`, async ({ params, request }) => {
    await delay(300)
    initMockRegistrations()

    const id = decodeURIComponent(params.id as string)
    const payload = (await request.json()) as UpdateAssetRegistrationPayload
    const reg = mockRegistrations.get(id)

    if (!reg) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '资产登记申请不存在' },
        { status: 404 }
      )
    }

    if (payload.name !== undefined) reg.name = payload.name
    if (payload.type !== undefined) reg.type = payload.type
    if (payload.description !== undefined) reg.description = payload.description
    if (payload.summary !== undefined) reg.summary = payload.summary
    if (payload.estimatedValue !== undefined) reg.estimatedValue = payload.estimatedValue
    if (payload.currency !== undefined) reg.currency = payload.currency
    reg.updatedAt = new Date().toISOString()

    return HttpResponse.json({ data: reg })
  }),

  // POST /assets/registrations/:id/files - upload file
  http.post(`${BASE_URL}/assets/registrations/:id/files`, async ({ params, request }) => {
    await delay(800)
    initMockRegistrations()

    const id = decodeURIComponent(params.id as string)
    const reg = mockRegistrations.get(id)

    if (!reg) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '资产登记申请不存在' },
        { status: 404 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const category = formData.get('category') as string | null

    const newFile: AssetRegistrationFile = {
      id: `file-${Date.now()}`,
      name: file?.name || 'upload.pdf',
      path: `/uploads/${id}/${file?.name || 'upload.pdf'}`,
      size: file?.size || 0,
      mimeType: file?.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
      category: (category as AssetRegistrationFile['category']) || undefined,
    }

    reg.files.push(newFile)
    reg.filesCount = reg.files.length
    reg.updatedAt = new Date().toISOString()

    return HttpResponse.json({ data: newFile }, { status: 201 })
  }),

  // DELETE /assets/registrations/:id/files/:fileId - delete file
  http.delete(`${BASE_URL}/assets/registrations/:id/files/:fileId`, async ({ params }) => {
    await delay(300)
    initMockRegistrations()

    const id = decodeURIComponent(params.id as string)
    const fileId = decodeURIComponent(params.fileId as string)
    const reg = mockRegistrations.get(id)

    if (!reg) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '资产登记申请不存在' },
        { status: 404 }
      )
    }

    reg.files = reg.files.filter((f) => f.id !== fileId)
    reg.filesCount = reg.files.length
    reg.updatedAt = new Date().toISOString()

    return new HttpResponse(null, { status: 204 })
  }),

  // POST /assets/registrations/:id/submit
  http.post(`${BASE_URL}/assets/registrations/:id/submit`, async ({ params }) => {
    await delay(400)
    initMockRegistrations()

    const id = decodeURIComponent(params.id as string)
    const reg = mockRegistrations.get(id)

    if (!reg) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '资产登记申请不存在' },
        { status: 404 }
      )
    }

    reg.status = 'PENDING_ENDORSEMENT'
    reg.updatedAt = new Date().toISOString()
    reg.timeline?.push({
      timestamp: new Date().toISOString(),
      event: '提交申请',
      actor: '当前用户',
    })

    return HttpResponse.json({ data: reg })
  }),

  // POST /assets/registrations/:id/lock-and-anchor
  http.post(`${BASE_URL}/assets/registrations/:id/lock-and-anchor`, async ({ params }) => {
    await delay(1000)
    initMockRegistrations()

    const id = decodeURIComponent(params.id as string)
    const reg = mockRegistrations.get(id)

    if (!reg) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '资产登记申请不存在' },
        { status: 404 }
      )
    }

    reg.status = 'FILES_LOCKED'
    reg.updatedAt = new Date().toISOString()
    reg.timeline?.push({
      timestamp: new Date().toISOString(),
      event: '文件已锁定',
    })

    await delay(500)
    reg.status = 'ANCHORING'
    reg.manifestRoot = '0x' + Array(64).fill('0').map(() => Math.floor(Math.random() * 16).toString(16)).join('')
    reg.timeline?.push({
      timestamp: new Date().toISOString(),
      event: '开始锚定 Manifest',
    })

    await delay(500)
    reg.status = 'READY'
    reg.manifestAnchorStatus = 'confirmed'
    reg.manifestBlockNumber = Math.floor(Math.random() * 100000) + 10000
    reg.manifestAnchoredAt = new Date().toISOString()
    reg.timeline?.push({
      timestamp: new Date().toISOString(),
      event: 'Manifest 锚定完成',
      details: `区块号 ${reg.manifestBlockNumber}`,
    })

    return HttpResponse.json({ data: reg })
  }),

  // POST /assets/registrations/:id/cancel
  http.post(`${BASE_URL}/assets/registrations/:id/cancel`, async ({ params }) => {
    await delay(300)
    initMockRegistrations()

    const id = decodeURIComponent(params.id as string)
    const reg = mockRegistrations.get(id)

    if (!reg) {
      return HttpResponse.json(
        { code: 'NOT_FOUND', message: '资产登记申请不存在' },
        { status: 404 }
      )
    }

    reg.status = 'CANCELLED'
    reg.updatedAt = new Date().toISOString()
    reg.timeline?.push({
      timestamp: new Date().toISOString(),
      event: '已取消',
      actor: '当前用户',
    })

    return HttpResponse.json({ data: reg })
  }),
]
