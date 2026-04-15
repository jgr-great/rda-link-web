import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminRolesApi } from '@/api/admin'
import type { Role, Permission } from '@/types/identity'
import type { ScopeType } from '@/types/identity'
import { EditPermissionsModal } from './EditPermissionsModal'

export function RoleCard({
  role,
  scopeType,
  onChanged,
}: {
  role: Role
  scopeType: ScopeType
  onChanged: () => void
}) {
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [loadingPerms, setLoadingPerms] = useState(true)
  const [showEditPerms, setShowEditPerms] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(role.name)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        setLoadingPerms(true)
        setError(null)
        const data = await adminRolesApi.getPermissions(role.id)
        setPermissions(data)
      } catch {
        setError('权限加载失败')
      } finally {
        setLoadingPerms(false)
      }
    })()
  }, [role.id])

  const handleDelete = async () => {
    if (!confirm(`确定删除角色 "${role.name}"？`)) return
    try {
      setError(null)
      await adminRolesApi.remove(role.id)
      onChanged()
    } catch {
      setError('删除失败')
    }
  }

  const handleSaveName = async () => {
    const trimmed = editName.trim()
    if (!trimmed || trimmed === role.name) {
      setEditing(false)
      setEditName(role.name)
      return
    }
    try {
      setSaving(true)
      setError(null)
      await adminRolesApi.update(role.id, { name: trimmed })
      setEditing(false)
      onChanged()
    } catch {
      setError('保存失败')
    } finally {
      setSaving(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSaveName()
    } else if (e.key === 'Escape') {
      setEditing(false)
      setEditName(role.name)
    }
  }

  return (
    <Card>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {editing ? (
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onKeyDown={handleKeyDown}
                  autoFocus
                  disabled={saving}
                  className="text-sm font-semibold text-slate-900 px-2 py-0.5 border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  onClick={handleSaveName}
                  disabled={saving}
                  className="text-green-600 hover:text-green-700 p-0.5"
                  title="保存"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </button>
                <button
                  onClick={() => { setEditing(false); setEditName(role.name) }}
                  className="text-slate-400 hover:text-slate-600 p-0.5"
                  title="取消"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <>
                <span className="text-sm font-semibold text-slate-900">{role.name}</span>
                <button
                  onClick={() => { setEditing(true); setEditName(role.name) }}
                  className="text-slate-400 hover:text-blue-600 p-0.5 transition-colors shrink-0"
                  title="编辑角色名"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              </>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowEditPerms(true)}
              className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
            >
              编辑权限
            </button>
            <button
              onClick={handleDelete}
              className="text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
            >
              删除
            </button>
          </div>
        </div>

        {error && <ErrorAlert message={error} />}

        <div>
          <span className="text-xs font-medium text-slate-500">权限</span>
          {loadingPerms ? (
            <div className="py-2"><LoadingSpinner /></div>
          ) : permissions.length === 0 ? (
            <div className="text-xs text-slate-400 py-2">暂无权限</div>
          ) : (
            <div className="flex flex-wrap gap-2 mt-1">
              {permissions.map((p) => (
                <span
                  key={p.key}
                  className="text-xs font-mono bg-slate-100 text-slate-700 px-2 py-1 rounded"
                  title={p.description}
                >
                  {p.key}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {showEditPerms && (
        <EditPermissionsModal
          roleId={role.id}
          roleName={role.name}
          scopeType={scopeType}
          currentPermissions={permissions}
          onClose={() => setShowEditPerms(false)}
          onSuccess={async () => {
            setShowEditPerms(false)
            try {
              setError(null)
              const data = await adminRolesApi.getPermissions(role.id)
              setPermissions(data)
            } catch {
              setError('权限加载失败')
            }
          }}
        />
      )}
    </Card>
  )
}
