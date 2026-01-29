import { useState, useRef } from 'react'
import type { KYBDocumentType } from '@/types/node'
import { uploadKYBDocument } from '@/api/upload'

const MAX_SIZE_BYTES = 10 * 1024 * 1024 // 10MB
const ACCEPT = '.pdf,.jpg,.jpeg,.png'
const ACCEPT_PDF = '.pdf'

interface FileUploaderProps {
  type: KYBDocumentType
  value: { fileHash: string; fileName: string; uploadedAt: string } | null
  onChange: (doc: { fileHash: string; fileName: string; uploadedAt: string }) => void
  onClear?: () => void
  disabled?: boolean
  className?: string
}

export function FileUploader({
  type,
  value,
  onChange,
  onClear,
  disabled,
  className = '',
}: FileUploaderProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const accept = type === 'LEGAL_OPINION' ? ACCEPT_PDF : ACCEPT

  const validateFile = (file: File): string | null => {
    if (file.size > MAX_SIZE_BYTES) {
      return '单文件不超过 10MB'
    }
    const ext = file.name.split('.').pop()?.toLowerCase()
    const allowed = type === 'LEGAL_OPINION' ? ['pdf'] : ['pdf', 'jpg', 'jpeg', 'png']
    if (!ext || !allowed.includes(ext)) {
      return '仅支持 PDF、JPG、PNG 格式'
    }
    return null
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')
    const err = validateFile(file)
    if (err) {
      setError(err)
      return
    }

    setUploading(true)
    try {
      const result = await uploadKYBDocument(file, type)
      onChange({
        fileHash: result.fileHash,
        fileName: result.fileName,
        uploadedAt: result.uploadedAt,
      })
    } catch {
      setError('上传失败，请重试')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files?.[0]
    if (!file || disabled || uploading) return
    setError('')
    const err = validateFile(file)
    if (err) {
      setError(err)
      return
    }
    setUploading(true)
    try {
      const result = await uploadKYBDocument(file, type)
      onChange({
        fileHash: result.fileHash,
        fileName: result.fileName,
        uploadedAt: result.uploadedAt,
      })
    } catch {
      setError('上传失败，请重试')
    } finally {
      setUploading(false)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  return (
    <div className={className}>
      {value ? (
        <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg">📄</span>
            <div className="min-w-0">
              <div className="font-medium text-sm text-slate-900 truncate">{value.fileName}</div>
              <div className="text-xs text-slate-500">已上传</div>
            </div>
          </div>
          {!disabled && (
            <button
              type="button"
              onClick={onClear}
              className="text-sm text-red-600 hover:text-red-700 flex-shrink-0 ml-2"
            >
              删除
            </button>
          )}
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            disabled || uploading
              ? 'border-slate-200 bg-slate-50 cursor-not-allowed'
              : 'border-slate-300 hover:border-blue-400 hover:bg-blue-50/50 cursor-pointer'
          }`}
          onClick={() => !disabled && !uploading && inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={handleFileChange}
            disabled={disabled || uploading}
          />
          {uploading ? (
            <p className="text-sm text-slate-500">上传中...</p>
          ) : (
            <>
              <p className="text-sm text-slate-600 mb-1">+ 点击上传</p>
              <p className="text-xs text-slate-400">或拖拽文件到此处</p>
              <p className="text-xs text-slate-400 mt-1">支持 PDF、JPG、PNG，单文件不超过 10MB</p>
            </>
          )}
        </div>
      )}
      {error && <p className="text-sm text-red-600 mt-1">{error}</p>}
    </div>
  )
}
