import { useState } from 'react'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminRolesApi } from '@/api/admin'
import { getPermissionOptions } from '@/constants'
import type { Permission } from '@/types/identity'
import type { ScopeType } from '@/types/identity'

export function EditPermissionsModal({
  roleId,
  roleName,
  scopeType,
  currentPermissions,
  onClose,
  onSuccess,
}: {
  roleId: string
  roleName: string
  scopeType: ScopeType
  currentPermissions: Permission[]
  onClose: () => void
  onSuccess: () => void
}) {
  const permOptions = getPermissionOptions(scopeType)
  const [selectedPerms, setSelectedPerms] = useState<string[]>(
    currentPermissions.map((p) => p.key)
  )
  const [customPermInput, setCustomPermInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const togglePresetPerm = (key: string) => {
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    )
  }

  const addCustomPerm = () => {
    const key = customPermInput.trim()
    if (key && /^[a-z0-9_]+:[a-z0-9_]+$/i.test(key) && !selectedPerms.includes(key)) {
      setSelectedPerms((prev) => [...prev, key])
      setCustomPermInput('')
    }
  }

  const removePerm = (key: string) => {
    setSelectedPerms((prev) => prev.filter((p) => p !== key))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError(null)
      await adminRolesApi.setPermissions(roleId, selectedPerms)
      onSuccess()
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`编辑权限 - ${roleName}`} maxWidth="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">预设权限</label>
          <div className="space-y-2 max-h-40 overflow-y-auto border border-slate-200 rounded-lg p-3 bg-slate-50">
            {permOptions.map((opt) => (
              <label key={opt.key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedPerms.includes(opt.key)}
                  onChange={() => togglePresetPerm(opt.key)}
                  className="rounded text-blue-600"
                />
                <span className="text-sm font-mono">{opt.key}</span>
                <span className="text-xs text-slate-500">{opt.description}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            已选权限 ({selectedPerms.length})
          </label>
          <div className="flex flex-wrap gap-2">
            {selectedPerms.map((key) => (
              <span
                key={key}
                className="inline-flex items-center gap-1 text-xs font-mono bg-slate-200 text-slate-800 px-2 py-1 rounded"
              >
                {key}
                <button
                  type="button"
                  onClick={() => removePerm(key)}
                  className="text-slate-500 hover:text-red-600"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">自定义权限</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={customPermInput}
              onChange={(e) => setCustomPermInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomPerm())}
              placeholder="resource:action"
              className="flex-1 px-3 py-1.5 border border-slate-300 rounded text-sm font-mono"
            />
            <button
              type="button"
              onClick={addCustomPerm}
              className="px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded"
            >
              + 添加
            </button>
          </div>
        </div>

        <ModalActions>
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
            取消
          </button>
          <button
            type="submit"
            disabled={submitting || selectedPerms.length === 0}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? '保存中...' : '保存'}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}
