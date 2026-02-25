import { useState } from 'react'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminScopesApi } from '@/api/admin'
import type { Scope, ScopeType } from '@/types/identity'

const scopeTypeLabels: Record<ScopeType, string> = {
  platform: '平台',
  organization: '组织',
  project: '项目',
}

export function EditScopeModal({
  scope,
  onClose,
  onSuccess,
}: {
  scope: Scope
  onClose: () => void
  onSuccess: () => void
}) {
  const [name, setName] = useState(scope.name)
  const [description, setDescription] = useState(scope.description)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    try {
      setSubmitting(true)
      setError(null)
      await adminScopesApi.update(scope.id, {
        name: name.trim(),
        description: description.trim(),
      })
      onSuccess()
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`编辑${scopeTypeLabels[scope.type]}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            标识符
            <span className="text-slate-400 font-normal ml-1">（创建后不可修改）</span>
          </label>
          <div className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono text-slate-500">
            {scope.slug}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <ModalActions>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting || !name.trim()}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? '保存中...' : '保存'}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}
