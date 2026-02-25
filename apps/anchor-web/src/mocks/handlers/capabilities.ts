import { http, HttpResponse, delay } from 'msw'
import {
  mockKYCStatus,
  mockExpertStatus,
  setMockKYCStatus,
  setMockExpertStatus,
  resetMockCapabilities,
} from '../data/capabilities'

const BASE = '/api/v1'
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

// 使用 string 避免 DIDCapability 联合类型不包含扩展能力的问题
const REQUIREMENTS: Record<string, string> = {
  TICKET_REQUEST: '创建 DID 即可获得',
  ASSET_VIEW: '创建 DID 即可获得',
  ASSET_INVEST: '完成 KYC Standard 认证',
  ASSET_INVEST_ACCREDITED: '完成 KYC Accredited 认证',
  AUDIT_ATTEST: '完成专家资质认证',
  ASSET_ISSUE: '完成机构 KYB 认证',
  ASSET_HOST: '注册为机构节点',
  TICKET_ISSUE: '仅限 Trust Anchor',
  TICKET_VERIFY: '注册为节点',
  PAYMENT_RECEIVE: '注册为节点',
}

export const capabilitiesHandlers = [
  http.get(`${BASE_URL}/capabilities`, async () => {
    await delay(200)
    return HttpResponse.json({
      data: {
        available: ['TICKET_REQUEST', 'ASSET_VIEW'],
        locked: ['ASSET_INVEST', 'ASSET_INVEST_ACCREDITED', 'AUDIT_ATTEST'],
        requirements: REQUIREMENTS,
      },
    })
  }),

  http.post(`${BASE_URL}/kyc/start`, async ({ request }) => {
    await delay(500)
    const body = (await request.json()) as { level?: string }
    const level = body.level || 'STANDARD'

    setMockKYCStatus({ status: 'PENDING', level: level as 'BASIC' | 'STANDARD' | 'ACCREDITED' })
    await delay(1000)
    setMockKYCStatus({
      status: 'VERIFIED',
      level: level as 'BASIC' | 'STANDARD' | 'ACCREDITED',
      verifiedAt: new Date().toISOString(),
    })

    return HttpResponse.json({
      data: {
        sessionId: 'kyc-session-' + Date.now(),
        redirectUrl: 'https://kyc-provider.example.com/verify?session=' + Date.now(),
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        mockCompleted: true,
      },
    })
  }),

  http.get(`${BASE_URL}/kyc/status`, async () => {
    await delay(200)
    return HttpResponse.json({ data: { ...mockKYCStatus } })
  }),

  http.post(`${BASE_URL}/expert/apply`, async ({ request }) => {
    await delay(800)
    const body = (await request.json()) as { expertType?: string }
    const expertType = body.expertType || 'LEGAL'

    setMockExpertStatus({ status: 'PENDING', expertType })
    await delay(1000)
    setMockExpertStatus({
      status: 'APPROVED',
      expertType,
      approvedAt: new Date().toISOString(),
    })

    return HttpResponse.json({
      data: {
        applicationId: 'expert-app-' + Date.now(),
        mockApproved: true,
      },
    })
  }),

  http.get(`${BASE_URL}/expert/status`, async () => {
    await delay(200)
    return HttpResponse.json({ data: { ...mockExpertStatus } })
  }),

  // 开发测试用：模拟完成 KYC
  http.post(`${BASE_URL}/mock/kyc/complete`, async ({ request }) => {
    await delay(1500)
    const body = (await request.json()) as { level?: string }
    const level = (body.level || 'STANDARD') as 'BASIC' | 'STANDARD' | 'ACCREDITED'
    const status = { status: 'VERIFIED' as const, level, verifiedAt: new Date().toISOString() }
    setMockKYCStatus(status)
    return HttpResponse.json({ data: status })
  }),

  // 开发测试用：模拟批准专家资质
  http.post(`${BASE_URL}/mock/expert/approve`, async ({ request }) => {
    await delay(1500)
    const body = (await request.json()) as { expertType?: string }
    const expertType = body.expertType || 'LEGAL'
    const status = { status: 'APPROVED' as const, expertType, approvedAt: new Date().toISOString() }
    setMockExpertStatus(status)
    return HttpResponse.json({ data: status })
  }),

  // 开发测试用：重置 mock 状态
  http.post(`${BASE_URL}/mock/capabilities/reset`, async () => {
    resetMockCapabilities()
    return new HttpResponse(null, { status: 204 })
  }),
]
