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

/**
 * 从签名消息和签名中恢复 secp256k1 公钥，返回 JWK 格式
 */
export async function recoverPublicKeyJwk(message: string, signature: `0x${string}`): Promise<JsonWebKey> {
  const { hashMessage } = await import('viem')
  const { recoverPublicKey } = await import('viem')

  const hash = hashMessage(message)
  const uncompressedKey = await recoverPublicKey({ hash, signature })

  // uncompressedKey 格式: 0x04 + x(32 bytes) + y(32 bytes) = 65 bytes hex
  const keyHex = uncompressedKey.slice(4) // 去掉 0x04 前缀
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
