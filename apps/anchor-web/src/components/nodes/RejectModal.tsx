import { useState } from 'react'
import { Modal } from '@/components/ui'

interface RejectModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (reason: string) => Promise<void>
  applicantName: string
  applicantRole: string
}

export function RejectModal({
  isOpen,
  onClose,
  onConfirm,
  applicantName,
  applicantRole,
}: RejectModalProps) {
  const [reason, setReason] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleConfirm = async () => {
    if (!reason.trim()) {
      setError('请输入拒绝原因')
      return
    }
    setLoading(true)
    setError('')
    try {
      await onConfirm(reason)
      setReason('')
      onClose()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : '操作失败')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (!loading) {
      setReason('')
      setError('')
      onClose()
    }
  }

  return (
    <Modal open={isOpen} onClose={handleClose} title="拒绝入网申请">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-amber-600 bg-amber-50 p-3 rounded-lg">
          <span className="text-sm">您确定要拒绝该机构的入网申请吗？</span>
        </div>
        <div className="text-sm bg-slate-50 p-3 rounded-lg">
          <div><span className="text-slate-500">机构名称: </span><span className="font-medium text-slate-900">{applicantName}</span></div>
          <div><span className="text-slate-500">申请角色: </span><span className="font-medium text-slate-900">{applicantRole}</span></div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">拒绝原因 <span className="text-red-500">*</span></label>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="请输入拒绝原因..."
            rows={3}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>
        <p className="text-sm text-slate-500">拒绝后，该机构需要重新提交申请</p>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <button onClick={handleClose} disabled={loading} className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 disabled:opacity-50">
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading || !reason.trim()}
            className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading && (
              <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            )}
            确认拒绝
          </button>
        </div>
      </div>
    </Modal>
  )
}
