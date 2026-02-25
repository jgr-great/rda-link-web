import { Link, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { useWalletSync } from '@/hooks/useWalletSync'
import { navigation, didTools } from './nav-config'
import { RoleSwitcher } from './RoleSwitcher'
import type { UserRole } from '@/types'

interface SidebarProps {
  isLoggedIn: boolean
  currentRole: UserRole
}

export function Sidebar({ isLoggedIn, currentRole }: SidebarProps) {
  const location = useLocation()
  const { hasDID, did, identityLevel } = useAuthStore()
  const { isConnected } = useWalletSync()

  return (
    <aside className="w-64 bg-white border-r border-slate-200 h-screen sticky top-0 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center px-6 border-b border-slate-200 shrink-0">
        <Link to="/" className="text-xl font-bold text-slate-900">
          RDA Link
        </Link>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
        {navigation
          .filter((item) => {
            if (item.auth && !isLoggedIn) return false
            return (
              import.meta.env.DEV ||
              !item.roles ||
              item.roles.includes(currentRole)
            )
          })
          .map((item) => {
            const isActive =
              location.pathname === item.href ||
              (item.href !== '/' && location.pathname.startsWith(item.href))

            const visibleChildren =
              item.children?.filter(
                (child) =>
                  import.meta.env.DEV ||
                  !child.roles ||
                  child.roles.includes(currentRole)
              ) || []

            return (
              <div key={item.name}>
                <Link
                  to={item.href}
                  className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  {item.name}
                </Link>
                {visibleChildren.length > 0 && (
                  <div className="ml-6 mt-0.5 space-y-0.5">
                    {visibleChildren.map((child) => {
                      const childActive =
                        location.pathname === child.href ||
                        (child.href !== '/' &&
                          location.pathname.startsWith(child.href + '/'))
                      return (
                        <Link
                          key={child.href}
                          to={child.href}
                          className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
                            childActive
                              ? 'bg-blue-50 text-blue-700 font-medium'
                              : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                          }`}
                        >
                          {child.name}
                        </Link>
                      )
                    })}
                  </div>
                )}
              </div>
            )
          })}

        {/* DID Tools */}
        <div className="pt-4 mt-4 border-t border-slate-200">
          <div className="px-3 py-1 text-xs font-medium text-slate-400 uppercase tracking-wider">
            工具
          </div>
          {didTools.map((item) => {
            const isActive = location.pathname === item.href
            return (
              <Link
                key={item.href}
                to={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {item.name}
              </Link>
            )
          })}
        </div>
      </nav>

      {/* Bottom fixed area */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-3 space-y-2">
        {isLoggedIn && (
          <IdentityBadge hasDID={hasDID} did={did} identityLevel={identityLevel} isConnected={isConnected} />
        )}
        <RoleSwitcher />
      </div>
    </aside>
  )
}

function IdentityBadge({ hasDID, did, identityLevel, isConnected }: {
  hasDID: boolean
  did: string | null
  identityLevel: number
  isConnected: boolean
}) {
  if (hasDID && did) {
    return (
      <Link
        to={`/did/${encodeURIComponent(did)}`}
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-50 transition-colors group"
      >
        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0">
          <svg className="w-3.5 h-3.5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono text-xs text-slate-600 truncate group-hover:text-blue-600">{did}</div>
        </div>
        <span className="text-[10px] font-medium text-green-700 bg-green-50 px-1.5 py-0.5 rounded shrink-0">
          L{identityLevel}
        </span>
      </Link>
    )
  }

  const target = isConnected ? '/did/create' : '/connect-wallet'
  const label = isConnected ? '创建 DID' : '连接钱包'

  return (
    <Link
      to={target}
      className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors text-xs font-medium"
    >
      <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
        <svg className="w-3.5 h-3.5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
      </div>
      {label}
    </Link>
  )
}
