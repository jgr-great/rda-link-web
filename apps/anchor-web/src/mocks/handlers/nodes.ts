import { http, HttpResponse, delay } from 'msw'
import {
  initMockNodesData,
  mockNodes,
  mockApplications,
  mockEvents,
  generateNodeEvents,
} from '../data/nodes'
import type { OrganizationNode, NodeApplication } from '@/types/node'

const BASE = '/api/v1'
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

initMockNodesData()

// ─── Stats ─────────────────────────────────────────────────────────────────

export const nodesHandlers = [
  http.get(`${BASE_URL}/nodes/stats`, async () => {
    await delay(300)
    initMockNodesData()
    const nodes = Array.from(mockNodes.values())
    return HttpResponse.json({
      data: {
        total: nodes.length,
        online: nodes.filter(n => n.status === 'ONLINE').length,
        offline: nodes.filter(n => n.status === 'OFFLINE').length,
        pending: nodes.filter(n => n.status === 'PENDING').length,
        suspended: nodes.filter(n => n.status === 'SUSPENDED').length,
        deactivated: nodes.filter(n => n.status === 'DEACTIVATED').length,
      },
    })
  }),

  // check-alias must be before :did to avoid matching "check-alias" as did
  http.get(`${BASE_URL}/nodes/check-alias`, async ({ request }) => {
    await delay(200)
    initMockNodesData()
    const url = new URL(request.url)
    const alias = url.searchParams.get('alias') || ''
    const lower = alias.trim().toLowerCase()

    if (!lower || lower.length < 3) {
      return HttpResponse.json({ data: { available: false, suggestion: `${lower || 'node'}-001` } })
    }

    const usedByNodes = Array.from(mockNodes.values()).some(
      n => n.subdomain?.toLowerCase().startsWith(lower + '.') || n.did?.toLowerCase().endsWith(':' + lower)
    )
    const usedByApps = Array.from(mockApplications.values()).some(
      a => a.technical.preferredAlias?.toLowerCase() === lower
    )
    if (usedByNodes || usedByApps) {
      let suggestion = lower + '-001'
      for (let i = 1; i <= 99; i++) {
        const candidate = `${lower}-${String(i).padStart(2, '0')}`
        const taken =
          Array.from(mockNodes.values()).some(n => n.did?.toLowerCase().endsWith(':' + candidate)) ||
          Array.from(mockApplications.values()).some(a => a.technical.preferredAlias?.toLowerCase() === candidate)
        if (!taken) {
          suggestion = candidate
          break
        }
      }
      return HttpResponse.json({ data: { available: false, suggestion } })
    }
    return HttpResponse.json({ data: { available: true } })
  }),

  // Applications must be before :did to avoid "applications" matching :did
  http.get(`${BASE_URL}/nodes/applications`, async ({ request }) => {
    await delay(400)
    initMockNodesData()
    const url = new URL(request.url)
    const status = url.searchParams.get('status')

    let apps = Array.from(mockApplications.values())
    if (status) {
      apps = apps.filter(a => a.status === status)
    }
    apps.sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
    return HttpResponse.json({ data: apps })
  }),

  http.get(`${BASE_URL}/nodes/applications/:id`, async ({ params }) => {
    await delay(300)
    initMockNodesData()
    const id = params.id as string
    const app = mockApplications.get(id)
    if (!app) {
      return HttpResponse.json({ code: 'APPLICATION_NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }
    return HttpResponse.json({ data: app })
  }),

  // List nodes
  http.get(`${BASE_URL}/nodes`, async ({ request }) => {
    await delay(500)
    initMockNodesData()
    const url = new URL(request.url)
    const status = url.searchParams.getAll('status')
    const role = url.searchParams.getAll('role')
    const search = url.searchParams.get('search') || ''
    const sortBy = url.searchParams.get('sortBy') || 'approvedAt'
    const sortOrder = url.searchParams.get('sortOrder') || 'desc'
    const page = parseInt(url.searchParams.get('page') || '1', 10)
    const pageSize = parseInt(url.searchParams.get('pageSize') || '20', 10)

    let nodes = Array.from(mockNodes.values())

    if (status.length > 0) {
      nodes = nodes.filter(n => status.includes(n.status))
    }
    if (role.length > 0) {
      nodes = nodes.filter(n => role.includes(n.role))
    }
    if (search) {
      const s = search.toLowerCase()
      nodes = nodes.filter(n => n.name.toLowerCase().includes(s) || n.did.toLowerCase().includes(s))
    }

    nodes.sort((a, b) => {
      let aVal: string | number = ''
      let bVal: string | number = ''
      if (sortBy === 'name') {
        aVal = a.name
        bVal = b.name
      } else if (sortBy === 'approvedAt') {
        aVal = a.approvedAt || a.createdAt
        bVal = b.approvedAt || b.createdAt
      } else if (sortBy === 'lastHeartbeat') {
        aVal = a.lastHeartbeat || ''
        bVal = b.lastHeartbeat || ''
      }
      if (sortOrder === 'asc') {
        return aVal < bVal ? -1 : aVal > bVal ? 1 : 0
      }
      return aVal > bVal ? -1 : aVal < bVal ? 1 : 0
    })

    const offset = (page - 1) * pageSize
    const paginatedNodes = nodes.slice(offset, offset + pageSize)

    return HttpResponse.json({
      data: {
        data: paginatedNodes,
        pagination: {
          total: nodes.length,
          limit: pageSize,
          offset,
          hasMore: offset + pageSize < nodes.length,
        },
      },
    })
  }),

  // Get node detail
  http.get(`${BASE_URL}/nodes/:did`, async ({ params }) => {
    await delay(400)
    initMockNodesData()
    const did = decodeURIComponent(params.did as string)
    const node = mockNodes.get(did)
    if (!node) {
      return HttpResponse.json({ code: 'NODE_NOT_FOUND', message: '节点不存在' }, { status: 404 })
    }
    return HttpResponse.json({ data: node })
  }),

  // Get node events
  http.get(`${BASE_URL}/nodes/:did/events`, async ({ params }) => {
    await delay(300)
    initMockNodesData()
    const did = decodeURIComponent(params.did as string)
    const events = mockEvents.get(did) || []
    return HttpResponse.json({ data: events })
  }),

  // Suspend node
  http.post(`${BASE_URL}/nodes/:did/suspend`, async ({ params, request }) => {
    await delay(1000)
    initMockNodesData()
    const did = decodeURIComponent(params.did as string)
    const node = mockNodes.get(did)
    if (!node) {
      return HttpResponse.json({ code: 'NODE_NOT_FOUND', message: '节点不存在' }, { status: 404 })
    }
    if (node.status !== 'ONLINE') {
      return HttpResponse.json({ code: 'INVALID_STATUS', message: '只有在线节点可以暂停' }, { status: 400 })
    }
    const body = (await request.json()) as { reason?: string }
    node.status = 'SUSPENDED'
    delete node.metrics
    const events = mockEvents.get(did) || []
    events.unshift({
      id: `evt-${did}-${Date.now()}`,
      nodeDid: did,
      type: 'SUSPEND',
      description: `暂停服务 - ${body.reason || ''}`,
      operator: 'did:natp:main:east-1',
      operatorName: '当前用户',
      createdAt: new Date().toISOString(),
    })
    mockEvents.set(did, events)
    return new HttpResponse(null, { status: 204 })
  }),

  // Resume node
  http.post(`${BASE_URL}/nodes/:did/resume`, async ({ params }) => {
    await delay(1000)
    initMockNodesData()
    const did = decodeURIComponent(params.did as string)
    const node = mockNodes.get(did)
    if (!node) {
      return HttpResponse.json({ code: 'NODE_NOT_FOUND', message: '节点不存在' }, { status: 404 })
    }
    if (node.status !== 'SUSPENDED') {
      return HttpResponse.json({ code: 'INVALID_STATUS', message: '只有已暂停节点可以恢复' }, { status: 400 })
    }
    node.status = 'ONLINE'
    node.metrics = {
      vpnStatus: 'CONNECTED',
      sidecarStatus: 'HEALTHY',
      vaultStatus: 'HEALTHY',
      cpuUsage: Math.random() * 30,
      memoryUsage: Math.random() * 50 + 20,
      diskUsage: Math.random() * 40 + 20,
      activeConnections: Math.floor(Math.random() * 20),
    }
    node.lastHeartbeat = new Date().toISOString()
    const events = mockEvents.get(did) || []
    events.unshift({
      id: `evt-${did}-${Date.now()}`,
      nodeDid: did,
      type: 'RESUME',
      description: '恢复服务',
      operator: 'did:natp:main:east-1',
      operatorName: '当前用户',
      createdAt: new Date().toISOString(),
    })
    mockEvents.set(did, events)
    return new HttpResponse(null, { status: 204 })
  }),

  // Deactivate node
  http.post(`${BASE_URL}/nodes/:did/deactivate`, async ({ params, request }) => {
    await delay(1500)
    initMockNodesData()
    const did = decodeURIComponent(params.did as string)
    const node = mockNodes.get(did)
    if (!node) {
      return HttpResponse.json({ code: 'NODE_NOT_FOUND', message: '节点不存在' }, { status: 404 })
    }
    if (node.status === 'DEACTIVATED') {
      return HttpResponse.json({ code: 'INVALID_STATUS', message: '节点已退网' }, { status: 400 })
    }
    const body = (await request.json()) as { details?: string }
    node.status = 'DEACTIVATED'
    delete node.metrics
    const events = mockEvents.get(did) || []
    events.unshift({
      id: `evt-${did}-${Date.now()}`,
      nodeDid: did,
      type: 'DEACTIVATE',
      description: `强制退网 - ${body.details || ''}`,
      operator: 'did:natp:main:east-1',
      operatorName: '当前用户',
      createdAt: new Date().toISOString(),
    })
    mockEvents.set(did, events)
    return new HttpResponse(null, { status: 204 })
  }),

  // POST applications (after GET so GET is matched first)
  http.post(`${BASE_URL}/nodes/applications`, async ({ request }) => {
    await delay(800)
    initMockNodesData()
    const body = (await request.json()) as Record<string, unknown>
    const applicant = body.applicant as NodeApplication['applicant']
    const contact = body.contact as NodeApplication['contact']
    const technical = body.technical as NodeApplication['technical']
    const documents = (body.documents as Array<{ type: string; fileHash: string; fileName: string }>) || []

    const applicationId = `app-${Date.now()}`
    const now = new Date().toISOString()
    const newApp: NodeApplication = {
      id: applicationId,
      applicant,
      contact,
      technical: {
        publicKey: technical.publicKey,
        preferredAlias: technical.preferredAlias,
        expectedRole: technical.expectedRole,
        deploymentEnv: technical.deploymentEnv,
      },
      kybDocuments: documents.map(d => ({
        type: d.type as NodeApplication['kybDocuments'][0]['type'],
        fileHash: d.fileHash,
        fileName: d.fileName,
        uploadedAt: now,
      })),
      votes: [],
      status: 'PENDING',
      submittedAt: now,
    }
    mockApplications.set(applicationId, newApp)
    return HttpResponse.json({ data: { applicationId, status: 'PENDING' } }, { status: 201 })
  }),

  // Approve application
  http.post(`${BASE_URL}/nodes/applications/:id/approve`, async ({ params, request }) => {
    await delay(1000)
    initMockNodesData()
    const id = params.id as string
    const app = mockApplications.get(id)
    if (!app) {
      return HttpResponse.json({ code: 'APPLICATION_NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }
    if (app.status !== 'PENDING' && app.status !== 'VOTING') {
      return HttpResponse.json({ code: 'INVALID_STATUS', message: '申请状态不允许投票' }, { status: 400 })
    }
    const body = (await request.json()) as { comment?: string }
    app.votes.push({
      voter: 'did:natp:main:current',
      voterName: '当前用户',
      approve: true,
      comment: body.comment,
      votedAt: new Date().toISOString(),
    })
    if (app.status === 'PENDING') {
      app.status = 'VOTING'
    }
    const approvals = app.votes.filter(v => v.approve).length
    if (approvals >= 3) {
      app.status = 'APPROVED'
      app.decidedAt = new Date().toISOString()
      const newNode: OrganizationNode = {
        did: `did:natp:node:${app.technical.preferredAlias}`,
        name: app.applicant.legalName,
        nameEn: app.applicant.legalNameEn,
        role: app.technical.expectedRole,
        status: 'APPROVED',
        subdomain: `${app.technical.preferredAlias}.nodes.rwa.com`,
        vpnIp: `10.0.15.${100 + mockNodes.size}`,
        registrationNumber: app.applicant.registrationNumber,
        jurisdiction: app.applicant.jurisdiction,
        address: app.applicant.address,
        contact: app.contact,
        technical: {
          publicKey: app.technical.publicKey,
          deploymentEnv: app.technical.deploymentEnv,
        },
        createdAt: app.submittedAt,
        approvedAt: new Date().toISOString(),
      }
      mockNodes.set(newNode.did, newNode)
      mockEvents.set(newNode.did, generateNodeEvents(newNode))
      return HttpResponse.json({ data: { thresholdReached: true } })
    }
    return HttpResponse.json({ data: { thresholdReached: false } })
  }),

  // Reject application
  http.post(`${BASE_URL}/nodes/applications/:id/reject`, async ({ params, request }) => {
    await delay(1000)
    initMockNodesData()
    const id = params.id as string
    const app = mockApplications.get(id)
    if (!app) {
      return HttpResponse.json({ code: 'APPLICATION_NOT_FOUND', message: '申请不存在' }, { status: 404 })
    }
    if (app.status !== 'PENDING' && app.status !== 'VOTING') {
      return HttpResponse.json({ code: 'INVALID_STATUS', message: '申请状态不允许拒绝' }, { status: 400 })
    }
    const body = (await request.json()) as { reason?: string }
    app.status = 'REJECTED'
    app.decidedAt = new Date().toISOString()
    app.rejectionReason = body.reason
    return new HttpResponse(null, { status: 204 })
  }),
]
