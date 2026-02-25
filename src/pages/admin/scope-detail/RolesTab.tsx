import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminRolesApi } from '@/api/admin'
import type { Role, Permission } from '@/types/identity'

export function RolesTab({ scopeId }: { scopeId: string }) {
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expandedRole, setExpandedRole] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const fetchRoles = async () => {
    try {
      setLoading(true)
      const data = await adminRolesApi.list(scopeId)
      setRoles(data)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchRoles() }, [scopeId])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert message={error} />

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          + 创建角色
        </button>
      </div>

      {roles.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-400 border border-dashed border-slate-200 rounded-lg">
          暂无角色，点击上方按钮创建
        </div>
      ) : (
        <div className="space-y-3">
          {roles.map((role) => (
            <RoleCard
              key={role.id}
              role={role}
              expanded={expandedRole === role.id}
              onToggle={() => setExpandedRole(expandedRole === role.id ? null : role.id)}
              onChanged={fetchRoles}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateRoleModal
          scopeId={scopeId}
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false)
            fetchRoles()
          }}
        />
      )}
    </div>
  )
}

// ─── Role Card ──────────────────────────────────────────────────────

function RoleCard({
  role,
  expanded,
  onToggle,
  onChanged,
}: {
  role: Role
  expanded: boolean
  onToggle: () => void
  onChanged: () => void
}) {
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [loadingPerms, setLoadingPerms] = useState(false)
  const [showEditPerms, setShowEditPerms] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(role.name)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!expanded) return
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
  }, [expanded, role.id])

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
    <Card padding="none">
      <div
        className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors"
        onClick={onToggle}
      >
        <div className="flex items-center gap-3">
          <svg
            className={`w-4 h-4 text-slate-400 transition-transform ${expanded ? 'rotate-90' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>

          {editing ? (
            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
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
              {expanded && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setEditing(true)
                    setEditName(role.name)
                  }}
                  className="text-slate-400 hover:text-blue-600 p-0.5 transition-colors"
                  title="编辑角色名"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>
              )}
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!expanded && (
            <span className="text-xs text-slate-400">
              {permissions.length > 0 ? `${permissions.length} 个权限` : '点击展开'}
            </span>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleDelete()
            }}
            className="text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
          >
            删除
          </button>
        </div>
      </div>

      {expanded && (
        <div className="px-4 pb-4 border-t border-slate-100">
          {error && (
            <div className="pt-3">
              <ErrorAlert message={error} />
            </div>
          )}
          {loadingPerms ? (
            <div className="py-4"><LoadingSpinner /></div>
          ) : (
            <div className="pt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-500">权限列表</span>
                <button
                  onClick={() => setShowEditPerms(true)}
                  className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                >
                  编辑权限
                </button>
              </div>
              {permissions.length === 0 ? (
                <div className="text-xs text-slate-400 py-2">暂无权限</div>
              ) : (
                <div className="flex flex-wrap gap-2">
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
          )}
        </div>
      )}

      {showEditPerms && (
        <EditPermissionsModal
          roleId={role.id}
          roleName={role.name}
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

// ─── Create Role Modal ──────────────────────────────────────────────

function CreateRoleModal({
  scopeId,
  onClose,
  onSuccess,
}: {
  scopeId: string
  onClose: () => void
  onSuccess: () => void
}) {
  const [name, setName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError(null)
      await adminRolesApi.create(scopeId, { name: name.trim() })
      onSuccess()
    } catch (err: any) {
      setError(err.message || '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="创建角色">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">角色名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="如: 管理员、分析师"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <ModalActions>
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">取消</button>
          <button type="submit" disabled={submitting || !name.trim()} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {submitting ? '创建中...' : '创建'}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}

// ─── Edit Permissions Modal ─────────────────────────────────────────

function EditPermissionsModal({
  roleId,
  roleName,
  currentPermissions,
  onClose,
  onSuccess,
}: {
  roleId: string
  roleName: string
  currentPermissions: Permission[]
  onClose: () => void
  onSuccess: () => void
}) {
  const [permKeys, setPermKeys] = useState(currentPermissions.map((p) => p.key).join(', '))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError(null)
      const keys = permKeys.split(',').map((k) => k.trim()).filter(Boolean)
      await adminRolesApi.setPermissions(roleId, keys)
      onSuccess()
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`编辑权限 - ${roleName}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            权限列表（逗号分隔）
          </label>
          <textarea
            value={permKeys}
            onChange={(e) => setPermKeys(e.target.value)}
            rows={3}
            placeholder="如: asset:view, asset:edit, report:create"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
        <ModalActions>
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">取消</button>
          <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {submitting ? '保存中...' : '保存'}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}
