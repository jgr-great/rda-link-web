import { http, HttpResponse, delay } from 'msw'
import {
  initMockDIDData,
  mockDIDDocuments,
  mockAddressToDIDs,
  buildDIDResolutionResult,
} from '../data/did'
import type { DIDDocument, NATPRole, DIDCapability } from '@/types'

const BASE = '/api/v1'
const BASE_URL = typeof window === 'undefined' ? 'http://localhost' + BASE : BASE

initMockDIDData()

// DID API 直接返回 res.data，无 data 包装
export const didHandlers = [
  http.post(`${BASE_URL}/did/register`, async ({ request }) => {
    await delay(500)
    const body = (await request.json()) as Record<string, unknown>
    const alias = (body.alias as string) || `user-${Date.now()}`
    const namespace = (body.namespace as string) || 'user'
    const did = `did:natp:${namespace}:${alias}`

    const natpBody = body.natp as Record<string, unknown> | undefined
    const doc: DIDDocument = {
      '@context': ['https://www.w3.org/ns/did/v1', 'https://w3id.org/natp/v1'],
      id: did,
      controller: [did],
      verificationMethod: [
        {
          id: `${did}#key-1`,
          type: 'EcdsaSecp256k1VerificationKey2019',
          controller: did,
          publicKeyJwk: (body.publicKeyJwk as JsonWebKey) || { kty: 'EC', crv: 'secp256k1', x: 'x', y: 'y' },
        },
      ],
      authentication: [`${did}#key-1`],
      assertionMethod: [`${did}#key-1`],
      natp: {
        role: (natpBody?.role as NATPRole) || 'INVESTOR',
        registeredAt: new Date().toISOString(),
        kybStatus: 'PENDING',
        jurisdictions: (natpBody?.jurisdictions as string[]) || [],
        capabilities: (natpBody?.capabilities as DIDCapability[]) || [],
      },
    }
    mockDIDDocuments.set(did, doc)
    return HttpResponse.json({ did, document: doc }, { status: 201 })
  }),

  http.get(`${BASE_URL}/did/list`, async ({ request }) => {
    await delay(300)
    initMockDIDData()
    const url = new URL(request.url)
    const namespace = url.searchParams.get('namespace') as 'main' | 'node' | 'user' | null
    const status = url.searchParams.get('status')
    const limit = parseInt(url.searchParams.get('limit') || '20', 10)
    const offset = parseInt(url.searchParams.get('offset') || '0', 10)

    let docs = Array.from(mockDIDDocuments.values())
    if (namespace) {
      docs = docs.filter(d => d.id.startsWith(`did:natp:${namespace}:`))
    }
    if (status === 'confirmed') {
      docs = docs.filter(d => d.natp?.kybStatus === 'VERIFIED')
    } else if (status === 'pending') {
      docs = docs.filter(d => d.natp?.kybStatus === 'PENDING')
    }
    const total = docs.length
    const paginated = docs.slice(offset, offset + limit)
    return HttpResponse.json({ documents: paginated, total, limit, offset })
  }),

  http.get(`${BASE_URL}/did/resolve/:did`, async ({ params, request }) => {
    await delay(200)
    initMockDIDData()
    const did = decodeURIComponent(params.did as string)
    const url = new URL(request.url)
    const noCache = url.searchParams.get('noCache') === 'true'

    const doc = mockDIDDocuments.get(did) || null
    const result = buildDIDResolutionResult(doc, !noCache)
    return HttpResponse.json(result)
  }),

  http.patch(`${BASE_URL}/did/update/:did`, async ({ params, request }) => {
    await delay(400)
    initMockDIDData()
    const did = decodeURIComponent(params.did as string)
    const doc = mockDIDDocuments.get(did)
    if (!doc) {
      return HttpResponse.json({ code: 'DID_NOT_FOUND', message: 'DID 不存在' }, { status: 404 })
    }
    const body = (await request.json()) as Record<string, unknown>
    const updateNatp = body.updateNatp as Record<string, unknown> | undefined
    if (updateNatp && doc.natp) {
      doc.natp = { ...doc.natp, ...updateNatp }
    }
    return HttpResponse.json({ did, document: doc })
  }),

  http.delete(`${BASE_URL}/did/deactivate/:did`, async ({ params }) => {
    await delay(500)
    initMockDIDData()
    const did = decodeURIComponent(params.did as string)
    mockDIDDocuments.delete(did)
    return HttpResponse.json({ did, deactivated: true })
  }),

  http.get(`${BASE_URL}/did/lookup/address`, async ({ request }) => {
    await delay(300)
    initMockDIDData()
    const url = new URL(request.url)
    const address = url.searchParams.get('address') || ''

    const docs = mockAddressToDIDs.get(address.toLowerCase()) || []
    return HttpResponse.json({
      documents: docs,
      total: docs.length,
      account: address,
    })
  }),
]
