import { Link } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useDisconnect } from 'wagmi'
import { useAuthStore } from '@/stores/auth'

export function TopHeader() {
  const { identity, isLoggedIn, logout, disconnectWallet } = useAuthStore()
  const disconnect = useDisconnect()

  const handleLogout = () => {
    disconnect.mutate()
    disconnectWallet()
    logout()
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="text-sm text-slate-500" />

      <div className="flex items-center gap-4">
        <ConnectButton
          accountStatus="address"
          chainStatus="icon"
          showBalance={false}
        />

        {isLoggedIn ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">{identity?.display_name}</span>
            <button
              onClick={handleLogout}
              className="text-sm text-slate-500 hover:text-slate-700"
            >
              退出
            </button>
          </div>
        ) : (
          <Link
            to="/login"
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
          >
            登录
          </Link>
        )}
      </div>
    </header>
  )
}
