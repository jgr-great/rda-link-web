import { apiClient } from './client'
import type { KYBDocumentType } from '@/types/node'

export interface UploadedKYBDocument {
  fileHash: string
  fileName: string
  fileUrl?: string
  uploadedAt: string
}

/**
 * 上传 KYB 材料
 * 开发环境由 MSW 拦截并返回 mock 数据
 */
export async function uploadKYBDocument(
  file: File,
  type: KYBDocumentType
): Promise<UploadedKYBDocument> {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', type)
  const res = await apiClient.post<{ data: UploadedKYBDocument }>('/upload/kyb', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return res.data.data
}
