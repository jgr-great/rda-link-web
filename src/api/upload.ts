import { apiClient, mockDelay, IS_MOCK } from './client'
import type { KYBDocumentType } from '@/types/node'

export interface UploadedKYBDocument {
  fileHash: string
  fileName: string
  fileUrl?: string
  uploadedAt: string
}

/**
 * 上传 KYB 材料
 * Mock: 模拟计算 fileHash（前缀 + 文件名/大小），返回可被申请表单使用的结构
 */
export async function uploadKYBDocument(
  file: File,
  type: KYBDocumentType
): Promise<UploadedKYBDocument> {
  if (IS_MOCK) {
    await mockDelay(600)
    const uploadedAt = new Date().toISOString()
    const fileHash = `0x${Array.from(new Uint8Array(32))
      .fill(0)
      .map((_, i) => (file.name.charCodeAt(i % file.name.length) + file.size + i).toString(16).padStart(2, '0'))
      .join('')}`
    return {
      fileHash,
      fileName: file.name,
      uploadedAt,
    }
  }

  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', type)
  const res = await apiClient.post<{ data: UploadedKYBDocument }>('/upload/kyb', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}
