import { Outlet } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { useWalletSync } from '@/hooks/useWalletSync'
import { UpgradeBanner } from './UpgradeBanner'
import { Sidebar } from './Sidebar'
import { TopHeader } from './TopHeader'

export function MainLayout() {
  const { identityLevel, isLoggedIn, currentRole } = useAuthStore()
  const { isConnected } = useWalletSync()

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar isLoggedIn={isLoggedIn} currentRole={currentRole} />

      <div className="flex-1 flex flex-col min-h-screen">
        <UpgradeBanner
          isLoggedIn={isLoggedIn}
          isConnected={isConnected}
          identityLevel={identityLevel}
        />
        <TopHeader />

        <main className="p-6 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
