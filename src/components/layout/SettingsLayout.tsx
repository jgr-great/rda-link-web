import { Outlet, Link, useLocation } from 'react-router-dom'

const settingsNav = [
  { name: '账户设置', href: '/settings/account' },
  { name: '我的组织', href: '/scopes', external: true },
  { name: '角色申请', href: '/settings/identities' },
  { name: '我的 DID', href: '/settings/did' },
  { name: '钱包管理', href: '/settings/wallets' },
]

export function SettingsLayout() {
  const location = useLocation()

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex gap-8">
        {/* Settings Sidebar */}
        <nav className="w-48 shrink-0">
          <div className="sticky top-24 space-y-1">
            {settingsNav.map((item) => {
              const isActive = location.pathname === item.href
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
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

        {/* Settings Content */}
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
