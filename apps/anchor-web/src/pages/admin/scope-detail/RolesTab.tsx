import { useState, useEffect } from 'react'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminRolesApi } from '@/api/admin'
import { identityApi } from '@/api/identity'
import type { Role } from '@/types/identity'
import type { ScopeType } from '@/types/identity'
import { UserRoleCard, RoleCard, CreateRolePage } from './roles'

interface RolesTabProps {
  scopeId: string
  scopeType?: ScopeType
  mode?: 'admin' | 'user'
}

export function RolesTab({ scopeId, scopeType = 'organization', mode = 'admin' }: RolesTabProps) {
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [applyingRole, setApplyingRole] = useState<string | null>(null)
  const [applySuccess, setApplySuccess] = useState<string | null>(null)

  const isAdmin = mode === 'admin'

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

  const handleApplyRole = async (roleId: string) => {
    try {
      setApplyingRole(roleId)
      setError(null)
      setApplySuccess(null)
      await identityApi.applyRole(scopeId, roleId)
      const role = roles.find((r) => r.id === roleId)
      setApplySuccess(`已提交「${role?.name || ''}」角色申请，请等待审批`)
    } catch (err: any) {
      setError(err.message || '申请失败')
    } finally {
      setApplyingRole(null)
    }
  }

  if (loading) return <LoadingSpinner />

  if (showCreate && isAdmin) {
    return (
      <CreateRolePage
        scopeId={scopeId}
        scopeType={scopeType}
        onCancel={() => setShowCreate(false)}
        onSuccess={() => {
          setShowCreate(false)
          fetchRoles()
        }}
      />
    )
  }

  return (
    <div className="space-y-4">
      {isAdmin && (
        <div className="flex justify-end">
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            + 创建角色
          </button>
        </div>
      )}

      {error && <ErrorAlert message={error} />}

      {applySuccess && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          {applySuccess}
        </div>
      )}

      {roles.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-400 border border-dashed border-slate-200 rounded-lg">
          {isAdmin ? '暂无角色，点击上方按钮创建' : '该组织暂无可申请的角色'}
        </div>
      ) : (
        <div className="space-y-3">
          {roles.map((role) => (
            isAdmin ? (
              <RoleCard
                key={role.id}
                role={role}
                scopeType={scopeType}
                onChanged={fetchRoles}
              />
            ) : (
              <UserRoleCard
                key={role.id}
                role={role}
                applying={applyingRole === role.id}
                onApply={() => handleApplyRole(role.id)}
              />
            )
          ))}
        </div>
      )}
    </div>
  )
}
