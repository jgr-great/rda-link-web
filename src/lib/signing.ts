/**
 * 签名工具库
 * 
 * 提供统一的签名消息格式和签名流程
 * 所有需要钱包签名的操作都应使用此库
 */

// ============================================================================
// 签名消息类型
// ============================================================================

export type SigningAction = 
  | 'DID_CREATE'
  | 'DID_UPDATE'
  | 'DID_DEACTIVATE'
  | 'KYC_UPGRADE'
  | 'EXPERT_APPLY'
  | 'NODE_APPLICATION'

// ============================================================================
// 签名消息构建器
// ============================================================================

interface SigningMessageParams {
  action: SigningAction
  did?: string
  walletAddress?: string
  extra?: Record<string, string>
}

/**
 * 构建标准化签名消息
 * 
 * 格式:
 * ```
 * [Action Description]
 * 
 * Action: ACTION_TYPE
 * DID: did:natp:...  (如适用)
 * Wallet: 0x...
 * Timestamp: 1234567890
 * Nonce: abc123
 * 
 * [Extra Fields]
 * ```
 */
export function buildSigningMessage(params: SigningMessageParams): {
  message: string
  timestamp: number
  nonce: string
} {
  const timestamp = Math.floor(Date.now() / 1000)
  const nonce = generateNonce()
  
  const actionDescriptions: Record<SigningAction, string> = {
    DID_CREATE: 'I authorize the creation of a new DID',
    DID_UPDATE: 'I authorize the update of my DID Document',
    DID_DEACTIVATE: 'I authorize the deactivation of my DID',
    KYC_UPGRADE: 'I authorize upgrading my DID capabilities via KYC',
    EXPERT_APPLY: 'I authorize applying for expert credentials',
    NODE_APPLICATION: 'I authorize submitting this node onboarding application',
  }
  
  const lines: string[] = [
    actionDescriptions[params.action],
    '',
    `Action: ${params.action}`,
  ]
  
  if (params.did) {
    lines.push(`DID: ${params.did}`)
  }
  
  if (params.walletAddress) {
    lines.push(`Wallet: ${params.walletAddress}`)
  }
  
  lines.push(`Timestamp: ${timestamp}`)
  lines.push(`Nonce: ${nonce}`)
  
  // 添加额外字段
  if (params.extra) {
    lines.push('')
    for (const [key, value] of Object.entries(params.extra)) {
      lines.push(`${key}: ${value}`)
    }
  }
  
  return {
    message: lines.join('\n'),
    timestamp,
    nonce,
  }
}

/**
 * 构建节点入网申请签名消息（与设计文档 03-node-application 第 8 节一致）
 * 格式: NODE_APPLICATION:{legalName}:{registrationNumber}:{role}:{alias}:{timestamp}
 */
export function buildNodeApplicationMessage(params: {
  legalName: string
  registrationNumber: string
  role: string
  alias: string
}): { message: string; timestamp: number } {
  const timestamp = Math.floor(Date.now() / 1000)
  const message = `NODE_APPLICATION:${params.legalName}:${params.registrationNumber}:${params.role}:${params.alias}:${timestamp}`
  return { message, timestamp }
}

// ============================================================================
// 签名请求构建器
// ============================================================================

export interface SignedRequest {
  signature: string
  signedAt: number
  nonce: string
}

/**
 * 创建签名请求对象
 */
export function createSignedRequest(
  signature: string,
  timestamp: number,
  nonce: string
): SignedRequest {
  return {
    signature,
    signedAt: timestamp,
    nonce,
  }
}

// ============================================================================
// 钱包派生公钥
// ============================================================================

// ============================================================================
// EIP-712 Typed Data (DID Operations)
// ============================================================================

const EIP712_DOMAIN = {
  name: 'RDA Link DID',
  version: '1',
} as const

const CREATE_DID_TYPES = {
  CreateDID: [
    { name: 'namespace', type: 'string' },
    { name: 'services', type: 'string' },
    { name: 'signedAt', type: 'uint256' },
  ],
} as const

const UPDATE_DID_TYPES = {
  UpdateDID: [
    { name: 'did', type: 'string' },
    { name: 'operations', type: 'string' },
    { name: 'signedAt', type: 'uint256' },
  ],
} as const

const DEACTIVATE_DID_TYPES = {
  DeactivateDID: [
    { name: 'did', type: 'string' },
    { name: 'reason', type: 'string' },
    { name: 'signedAt', type: 'uint256' },
  ],
} as const

/**
 * Go 的 json.Marshal 对 map 按字母序排列 key，
 * 前端必须保持一致以生成相同的 EIP-712 hash。
 */
export function canonicalJSON(obj: unknown): string {
  if (obj === null || obj === undefined) return 'null'
  if (typeof obj === 'string') return JSON.stringify(obj)
  if (typeof obj === 'number' || typeof obj === 'boolean') return String(obj)
  if (Array.isArray(obj)) return '[' + obj.map(canonicalJSON).join(',') + ']'
  if (typeof obj === 'object') {
    const sorted = Object.keys(obj as Record<string, unknown>).sort()
    return '{' + sorted.map(k =>
      JSON.stringify(k) + ':' + canonicalJSON((obj as Record<string, unknown>)[k])
    ).join(',') + '}'
  }
  return String(obj)
}

export function buildCreateDIDTypedData(params: {
  chainId: number
  namespace: string
  services?: unknown[]
  signedAt: number
}) {
  return {
    domain: { ...EIP712_DOMAIN, chainId: params.chainId },
    types: CREATE_DID_TYPES,
    primaryType: 'CreateDID' as const,
    message: {
      namespace: params.namespace,
      services: params.services?.length ? canonicalJSON(params.services) : '[]',
      signedAt: BigInt(params.signedAt),
    },
  }
}

export function buildUpdateDIDTypedData(params: {
  chainId: number
  did: string
  operations: unknown
  signedAt: number
}) {
  return {
    domain: { ...EIP712_DOMAIN, chainId: params.chainId },
    types: UPDATE_DID_TYPES,
    primaryType: 'UpdateDID' as const,
    message: {
      did: params.did,
      operations: canonicalJSON(params.operations),
      signedAt: BigInt(params.signedAt),
    },
  }
}

export function buildDeactivateDIDTypedData(params: {
  chainId: number
  did: string
  reason: string
  signedAt: number
}) {
  return {
    domain: { ...EIP712_DOMAIN, chainId: params.chainId },
    types: DEACTIVATE_DID_TYPES,
    primaryType: 'DeactivateDID' as const,
    message: {
      did: params.did,
      reason: params.reason,
      signedAt: BigInt(params.signedAt),
    },
  }
}

/**
 * 从 EIP-712 签名中恢复钱包的 secp256k1 公钥，返回完整 JWK（含 x、y）。
 * 在 signTypedData 之后调用，传入相同的 typed data 参数和签名。
 */
export async function recoverPublicKeyFromTypedData(
  typedData: {
    domain: Record<string, unknown>
    types: Record<string, readonly { readonly name: string; readonly type: string }[]>
    primaryType: string
    message: Record<string, unknown>
  },
  signature: `0x${string}`,
): Promise<JsonWebKey> {
  const { hashTypedData, recoverPublicKey } = await import('viem')

  const hash = hashTypedData(typedData as Parameters<typeof hashTypedData>[0])
  const uncompressedKey = await recoverPublicKey({ hash, signature })

  const keyHex = uncompressedKey.slice(4)
  const xHex = keyHex.slice(0, 64)
  const yHex = keyHex.slice(64)

  return {
    kty: 'EC',
    crv: 'secp256k1',
    x: hexToBase64Url(xHex),
    y: hexToBase64Url(yHex),
  }
}

function hexToBase64Url(hex: string): string {
  const bytes = new Uint8Array(hex.length / 2)
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16)
  }
  const base64 = btoa(String.fromCharCode(...bytes))
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/**
 * 生成 DID 标识符预览
 * 
 * 基于钱包地址生成用户 DID 的标识符部分
 * 实际 DID 由后端根据公钥生成
 */
export function previewDIDIdentifier(walletAddress: string): string {
  // 使用钱包地址的一部分作为预览
  // 实际 DID 由后端基于公钥哈希生成
  return walletAddress.toLowerCase().slice(2, 18)
}

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 生成随机 nonce
 */
function generateNonce(): string {
  const array = new Uint8Array(16)
  crypto.getRandomValues(array)
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * 验证签名时间戳是否有效（5分钟内）
 */
export function isTimestampValid(timestamp: number, maxAgeSeconds = 300): boolean {
  const now = Math.floor(Date.now() / 1000)
  return Math.abs(now - timestamp) <= maxAgeSeconds
}
