import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { adminRolesApi } from '@/api/admin'
import type { Role, Permission } from '@/types/identity'

export function UserRoleCard({
  role,
  applying,
  onApply,
}: {
  role: Role
  applying: boolean
  onApply: () => void
}) {
  const [permissions, setPermissions] = useState<Permission[]>([])
  const [loadingPerms, setLoadingPerms] = useState(true)

  useEffect(() => {
    ;(async () => {
      try {
        const data = await adminRolesApi.getPermissions(role.id)
        setPermissions(data)
      } catch {
        // silent
      } finally {
        setLoadingPerms(false)
      }
    })()
  }, [role.id])

  return (
    <Card>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-slate-900">{role.name}</span>
          <button
            onClick={onApply}
            disabled={applying}
            className="px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {applying ? '申请中...' : '申请加入'}
          </button>
        </div>

        <div>
          <span className="text-xs font-medium text-slate-500">权限</span>
          {loadingPerms ? (
            <div className="py-2"><LoadingSpinner /></div>
          ) : permissions.length === 0 ? (
            <div className="text-xs text-slate-400 py-2">暂无权限信息</div>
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
    </Card>
  )
}
