import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminScopesApi, adminRolesApi, adminUserRolesApi } from '@/api/admin'
import type { ScopeMember, Role } from '@/types/identity'

export function MembersTab({ scopeId }: { scopeId: string }) {
  const [members, setMembers] = useState<ScopeMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState('')
  const [assignTarget, setAssignTarget] = useState<ScopeMember | null>(null)

  const fetchMembers = async () => {
    try {
      setLoading(true)
      const data = await adminScopesApi.listMembers(scopeId)
      setMembers(data)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
  }, [scopeId])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert message={error} />

  const filtered = filter
    ? members.filter(
        (m) =>
          m.email.toLowerCase().includes(filter.toLowerCase()) ||
          (m.display_name || '').toLowerCase().includes(filter.toLowerCase()),
      )
    : members

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="搜索成员..."
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {filtered.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-400">暂无成员</div>
      ) : (
        <Card padding="none">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-4 py-3 text-slate-500 font-medium">用户</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">角色</th>
                <th className="text-right px-4 py-3 text-slate-500 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => (
                <tr key={member.account_id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{member.display_name || member.email}</div>
                    <div className="text-xs text-slate-400">{member.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    {member.roles.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {member.roles.map((r) => (
                          <span key={r} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                            {r}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">无角色</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setAssignTarget(member)}
                        className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                      >
                        分配角色
                      </button>
                      <button
                        onClick={async () => {
                          if (!confirm(`确定移除 ${member.display_name || member.email}？`)) return
                          await adminScopesApi.removeMember(scopeId, member.account_id)
                          setMembers((prev) => prev.filter((m) => m.account_id !== member.account_id))
                        }}
                        className="text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                      >
                        移除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {assignTarget && (
        <AssignRoleModal
          scopeId={scopeId}
          member={assignTarget}
          onClose={() => setAssignTarget(null)}
          onSuccess={() => {
            setAssignTarget(null)
            fetchMembers()
          }}
        />
      )}
    </div>
  )
}

function AssignRoleModal({
  scopeId,
  member,
  onClose,
  onSuccess,
}: {
  scopeId: string
  member: ScopeMember
  onClose: () => void
  onSuccess: () => void
}) {
  const [roles, setRoles] = useState<Role[]>([])
  const [currentRoleIds, setCurrentRoleIds] = useState<string[]>([])
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const [allRoles, userRoles] = await Promise.all([
          adminRolesApi.list(scopeId),
          adminUserRolesApi.list(scopeId, member.account_id),
        ])
        setRoles(allRoles)
        const ids = userRoles.map((r) => r.id)
        setCurrentRoleIds(ids)
        setSelectedRoleIds(ids)
      } catch (err: any) {
        setError(err.message || '加载失败')
      } finally {
        setLoading(false)
      }
    })()
  }, [scopeId, member.account_id])

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const toAdd = selectedRoleIds.filter((id) => !currentRoleIds.includes(id))
    const toRemove = currentRoleIds.filter((id) => !selectedRoleIds.includes(id))
    if (toAdd.length === 0 && toRemove.length === 0) {
      onClose()
      return
    }
    try {
      setSubmitting(true)
      setError(null)
      for (const roleId of toAdd) {
        await adminUserRolesApi.assign(scopeId, member.account_id, roleId)
      }
      for (const roleId of toRemove) {
        await adminUserRolesApi.remove(scopeId, member.account_id, roleId)
      }
      onSuccess()
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`分配角色 - ${member.display_name || member.email}`}>
      {loading ? (
        <div className="py-8"><LoadingSpinner /></div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <ErrorAlert message={error} />}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">选择角色</label>
            {roles.length === 0 ? (
              <p className="text-sm text-slate-500">该 Scope 暂无角色，请先创建角色</p>
            ) : (
              <div className="space-y-2">
                {roles.map((role) => (
                  <label key={role.id} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedRoleIds.includes(role.id)}
                      onChange={() => toggleRole(role.id)}
                      className="rounded text-blue-600"
                    />
                    <span className="text-sm font-medium">{role.name}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <ModalActions>
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
              取消
            </button>
            <button
              type="submit"
              disabled={submitting || roles.length === 0}
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? '保存中...' : '保存'}
            </button>
          </ModalActions>
        </form>
      )}
    </Modal>
  )
}
