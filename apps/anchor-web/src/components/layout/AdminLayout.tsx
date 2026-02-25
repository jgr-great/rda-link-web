import { Outlet, Link, useLocation } from 'react-router-dom'
import { RequireRole } from '@/components/auth/RequireRole'

const adminNav = [
  { name: '身份类型', href: '/admin/identity-types', description: '管理平台级身份类型' },
  { name: 'Scope 管理', href: '/admin/scopes', description: '组织和项目管理' },
  { name: '申请审批', href: '/admin/applications', description: '角色申请审批' },
]

export function AdminLayout() {
  const location = useLocation()

  return (
    <RequireRole roles={['admin']}>
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">管理后台</h1>
        <p className="text-sm text-slate-500 mt-1">身份类型、Scope 和成员管理</p>
      </div>

      <div className="flex gap-8">
        <nav className="w-52 shrink-0">
          <div className="sticky top-24 space-y-1">
            {adminNav.map((item) => {
              const isActive =
                location.pathname === item.href ||
                (item.href !== '/admin' && location.pathname.startsWith(item.href))
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {item.name}
                </Link>
              )
            })}
          </div>
        </nav>

        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
    </RequireRole>
  )
}
