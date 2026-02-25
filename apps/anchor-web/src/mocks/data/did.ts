import type { DIDDocument, DIDResolutionResult } from '@/types'

const now = new Date()
const ts = (daysAgo: number) => new Date(now.getTime() - daysAgo * 86_400_000).toISOString()

// ─── Mock DID Documents ─────────────────────────────────────────────────────

export const mockDIDDocuments: Map<string, DIDDocument> = new Map()

const sampleDIDs: DIDDocument[] = [
  {
    '@context': ['https://www.w3.org/ns/did/v1', 'https://w3id.org/natp/v1'],
    id: 'did:natp:user:alice-001',
    controller: ['did:natp:user:alice-001'],
    verificationMethod: [
      {
        id: 'did:natp:user:alice-001#key-1',
        type: 'EcdsaSecp256k1VerificationKey2019',
        controller: 'did:natp:user:alice-001',
        publicKeyJwk: { kty: 'EC', crv: 'secp256k1', x: 'alice-x', y: 'alice-y' },
      },
    ],
    authentication: ['did:natp:user:alice-001#key-1'],
    assertionMethod: ['did:natp:user:alice-001#key-1'],
    natp: {
      role: 'INVESTOR',
      registeredAt: ts(90),
      kybStatus: 'VERIFIED',
      jurisdictions: ['CN'],
      capabilities: ['TICKET_VERIFY', 'ASSET_HOST'],
    },
  },
  {
    '@context': ['https://www.w3.org/ns/did/v1', 'https://w3id.org/natp/v1'],
    id: 'did:natp:node:law-alliance-shanghai',
    controller: ['did:natp:node:law-alliance-shanghai'],
    verificationMethod: [
      {
        id: 'did:natp:node:law-alliance-shanghai#key-1',
        type: 'EcdsaSecp256k1VerificationKey2019',
        controller: 'did:natp:node:law-alliance-shanghai',
        publicKeyJwk: { kty: 'EC', crv: 'secp256k1', x: 'abc123', y: 'def456' },
      },
    ],
    authentication: ['did:natp:node:law-alliance-shanghai#key-1'],
    assertionMethod: ['did:natp:node:law-alliance-shanghai#key-1'],
    service: [
      {
        id: 'did:natp:node:law-alliance-shanghai#sidecar',
        type: 'NatpSidecar',
        serviceEndpoint: { internal: 'http://10.0.15.101:8080', external: 'https://law-alliance-sh.nodes.rwa.com' },
      },
    ],
    natp: {
      role: 'ISSUER',
      registeredAt: ts(30),
      kybStatus: 'VERIFIED',
      jurisdictions: ['CN'],
      capabilities: ['TICKET_ISSUE', 'TICKET_VERIFY', 'AUDIT_ATTEST', 'ASSET_HOST'],
    },
  },
  {
    '@context': ['https://www.w3.org/ns/did/v1', 'https://w3id.org/natp/v1'],
    id: 'did:natp:user:bob-002',
    controller: ['did:natp:user:bob-002'],
    verificationMethod: [
      {
        id: 'did:natp:user:bob-002#key-1',
        type: 'EcdsaSecp256k1VerificationKey2019',
        controller: 'did:natp:user:bob-002',
        publicKeyJwk: { kty: 'EC', crv: 'secp256k1', x: 'bob-x', y: 'bob-y' },
      },
    ],
    authentication: ['did:natp:user:bob-002#key-1'],
    assertionMethod: ['did:natp:user:bob-002#key-1'],
    natp: {
      role: 'CREATOR',
      registeredAt: ts(60),
      kybStatus: 'PENDING',
      jurisdictions: ['CN'],
      capabilities: ['TICKET_ISSUE', 'TICKET_VERIFY'],
    },
  },
]

// Address -> DID mapping for lookup
export const mockAddressToDIDs: Map<string, DIDDocument[]> = new Map()

// ─── Init ──────────────────────────────────────────────────────────────────

export function initMockDIDData() {
  if (mockDIDDocuments.size > 0) return

  sampleDIDs.forEach(doc => {
    mockDIDDocuments.set(doc.id, doc)
  })

  // Restore DID created in a previous session from auth store
  try {
    const raw = localStorage.getItem('rda-link-auth')
    if (raw) {
      const parsed = JSON.parse(raw)
      const did: string | null = parsed?.state?.did
      const didDoc = parsed?.state?.didDocument
      if (did && didDoc && !mockDIDDocuments.has(did)) {
        mockDIDDocuments.set(did, didDoc as DIDDocument)
      }
    }
  } catch { /* ignore parse errors */ }

  // Mock address lookup: 0x1234... -> alice
  mockAddressToDIDs.set('0x1234567890abcdef1234567890abcdef12345678', [sampleDIDs[0]])
  mockAddressToDIDs.set('0xabcdef1234567890abcdef1234567890abcdef12', [sampleDIDs[0], sampleDIDs[2]])
}

// ─── Helpers ───────────────────────────────────────────────────────────────

export function buildDIDResolutionResult(doc: DIDDocument | null, cached = false): DIDResolutionResult {
  const now = new Date().toISOString()
  return {
    didDocument: doc,
    didResolutionMetadata: {
      contentType: 'application/did+ld+json',
      retrieved: now,
      duration: 10,
      cached,
    },
    didDocumentMetadata: {
      created: doc ? ts(90) : now,
      updated: doc ? ts(10) : now,
      versionId: '1',
      deactivated: !doc,
    },
  }
}
