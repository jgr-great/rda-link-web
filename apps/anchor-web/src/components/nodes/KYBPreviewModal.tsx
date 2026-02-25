import type { KYBDocument } from '@/types/node'
import { Modal } from '@/components/ui'

interface KYBPreviewModalProps {
  isOpen: boolean
  onClose: () => void
  document: KYBDocument | null
}

export function KYBPreviewModal({ isOpen, onClose, document: doc }: KYBPreviewModalProps) {
  if (!doc) return null

  return (
    <Modal open={isOpen} onClose={onClose} title={doc.fileName} maxWidth="lg">
      <div className="space-y-4">
        <div className="bg-slate-100 rounded-lg p-8 text-center min-h-[300px] flex items-center justify-center">
          {doc.url ? (
            doc.fileName.toLowerCase().endsWith('.pdf') ? (
              <iframe src={doc.url} title={doc.fileName} className="w-full h-[400px] rounded border-0" />
            ) : (
              <img src={doc.url} alt={doc.fileName} className="max-w-full max-h-[400px] object-contain" />
            )
          ) : (
            <div className="text-slate-500">
              <svg className="w-16 h-16 mx-auto mb-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p>文件预览（Mock 模式）</p>
              <p className="text-sm mt-2">{doc.fileName}</p>
            </div>
          )}
        </div>
        <div className="flex items-center justify-between text-sm text-slate-500 border-t border-slate-100 pt-4">
          <span>上传时间: {new Date(doc.uploadedAt).toLocaleString('zh-CN')}</span>
          <span className="font-mono text-xs">哈希: {doc.fileHash.slice(0, 16)}...</span>
        </div>
      </div>
    </Modal>
  )
}
