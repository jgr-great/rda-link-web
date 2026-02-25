import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types'

interface RequireRoleProps {
  roles: UserRole[]
  children: React.ReactNode
}

export function RequireRole({ roles, children }: RequireRoleProps) {
  const navigate = useNavigate()
  const { currentRole, isLoggedIn } = useAuthStore()
  const [denied, setDenied] = useState(false)

  const allowed = import.meta.env.DEV || roles.includes(currentRole)

  useEffect(() => {
    if (!allowed) {
      setDenied(true)
      const timer = setTimeout(() => navigate('/', { replace: true }), 2000)
      return () => clearTimeout(timer)
    }
  }, [allowed, navigate])

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-4xl mb-4">🔒</div>
        <h2 className="text-lg font-semibold text-slate-900 mb-2">请先登录</h2>
        <p className="text-sm text-slate-500">访问此页面需要登录</p>
      </div>
    )
  }

  if (denied && !allowed) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="text-4xl mb-4">🚫</div>
        <h2 className="text-lg font-semibold text-slate-900 mb-2">无访问权限</h2>
        <p className="text-sm text-slate-500">您没有权限访问此页面，正在返回...</p>
      </div>
    )
  }

  return <>{children}</>
}
