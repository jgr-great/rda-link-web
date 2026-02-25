/**
 * Error Handling Utilities
 */

/**
 * Parse error message
 */
export function parseError(err: unknown): string {
  if (err instanceof Error) {
    return err.message
  }
  if (typeof err === 'string') {
    return err
  }
  if (typeof err === 'object' && err !== null) {
    const obj = err as Record<string, unknown>
    if (typeof obj.message === 'string') {
      return obj.message
    }
    if (typeof obj.error === 'string') {
      return obj.error
    }
  }
  return '发生未知错误'
}

/**
 * 解析钱包签名错误
 */
export function parseSigningError(err: unknown): string {
  const message = parseError(err)
  
  if (message.includes('User rejected') || message.includes('user rejected')) {
    return '您取消了签名'
  }
  if (message.includes('already exists')) {
    return '该钱包地址已有关联的 DID'
  }
  if (message.includes('not found')) {
    return 'DID 不存在'
  }
  if (message.includes('unauthorized') || message.includes('Unauthorized')) {
    return '无权执行此操作'
  }
  if (message.includes('invalid signature')) {
    return '签名无效'
  }
  
  return message || '操作失败，请重试'
}

/**
 * 解析 API 错误
 */
export function parseApiError(err: unknown): {
  code: string
  message: string
} {
  const message = parseError(err)
  
  if (err instanceof Error && 'code' in err) {
    return {
      code: String((err as Error & { code: string }).code),
      message,
    }
  }
  
  if (typeof err === 'object' && err !== null) {
    const obj = err as Record<string, unknown>
    if (typeof obj.code === 'string') {
      return {
        code: obj.code,
        message,
      }
    }
  }
  
  return {
    code: 'UNKNOWN',
    message,
  }
}
