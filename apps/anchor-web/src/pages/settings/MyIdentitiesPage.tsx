import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Modal } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { identityApi } from '@/api/identity'
import type { AvailableRole } from '@/types/identity'

export function MyIdentitiesPage() {
  const [showApply, setShowApply] = useState(false)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">角色申请</h2>
          <p className="text-sm text-slate-500 mt-1">申请组织或项目下的角色以获取相应权限</p>
        </div>
        <button
          onClick={() => setShowApply(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          申请角色
        </button>
      </div>

      <Card>
        <div className="text-center py-12 text-slate-500 text-sm">
          <p>选择您要加入的组织或项目，申请对应角色</p>
          <p className="text-xs text-slate-400 mt-1">审批通过后将获得相应权限</p>
        </div>
      </Card>

      {showApply && (
        <ApplyRoleModal
          onClose={() => setShowApply(false)}
          onSuccess={() => setShowApply(false)}
        />
      )}
    </div>
  )
}

// ─── Apply Role Modal ───────────────────────────────────────────────

function ApplyRoleModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void
  onSuccess: () => void
}) {
  const [available, setAvailable] = useState<AvailableRole[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [applying, setApplying] = useState<string | null>(null)
  const [selectedScope, setSelectedScope] = useState<string>('')

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const data = await identityApi.getAvailableRoles()
        setAvailable(data)
        if (data.length > 0) setSelectedScope(data[0].scope.id)
      } catch (err: any) {
        setError(err.message || '加载失败')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const currentScopeRoles = available.find((a) => a.scope.id === selectedScope)

  const handleApply = async (roleId: string) => {
    try {
      setApplying(roleId)
      setError(null)
      await identityApi.applyRole(selectedScope, roleId)
      onSuccess()
    } catch (err: any) {
      setError(err.message || '申请失败')
    } finally {
      setApplying(null)
    }
  }

  return (
    <Modal open onClose={onClose} title="申请 Scope 角色" maxWidth="lg">
      {loading ? (
        <div className="py-8"><LoadingSpinner /></div>
      ) : (
        <div className="space-y-4">
          {error && <ErrorAlert message={error} />}

          {available.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-400">暂无可申请的角色</div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  选择组织/项目
                </label>
                <select
                  value={selectedScope}
                  onChange={(e) => setSelectedScope(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {available.map((a) => (
                    <option key={a.scope.id} value={a.scope.id}>
                      {a.scope.name}
                      {a.scope.type === 'organization' ? ' (组织)' : a.scope.type === 'project' ? ' (项目)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="text-sm font-medium text-slate-700 mb-2">可申请的角色</div>
                {currentScopeRoles && currentScopeRoles.roles.length > 0 ? (
                  <div className="space-y-2">
                    {currentScopeRoles.roles.map((role) => (
                      <div
                        key={role.id}
                        className="flex items-center justify-between p-3 border border-slate-200 rounded-lg"
                      >
                        <span className="text-sm font-medium text-slate-900">{role.name}</span>
                        <button
                          onClick={() => handleApply(role.id)}
                          disabled={applying === role.id}
                          className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                          {applying === role.id ? '申请中...' : '申请'}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-slate-400 py-4 text-center">该 Scope 暂无可申请的角色</div>
                )}
              </div>
            </>
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
