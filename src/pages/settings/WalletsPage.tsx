import { useDisconnect } from 'wagmi'
import { useWalletSync } from '@/hooks/useWalletSync'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAuthStore } from '@/stores/auth'

export function WalletsPage() {
  const { address, isConnected } = useWalletSync()
  const { disconnect } = useDisconnect()
  const { isLoggedIn, did, hasDID } = useAuthStore()

  if (!isLoggedIn) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">请先登录</h1>
        <p className="text-slate-500">登录后管理您的钱包</p>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">钱包管理</h1>
        <p className="text-slate-500 mt-1">查看当前连接的钱包状态</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">当前钱包</h2>

        {isConnected && address ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-lg">
                🦊
              </div>
              <div>
                <div className="font-mono text-sm text-slate-900">
                  {address.slice(0, 6)}...{address.slice(-4)}
                </div>
                <div className="text-xs text-green-600">已连接</div>
                {hasDID && did && (
                  <div className="text-xs text-slate-500 mt-1">
                    已关联 DID: <span className="font-mono">{did.slice(0, 20)}...</span>
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={() => disconnect()}
              className="px-4 py-2 border border-slate-200 text-slate-600 text-sm rounded-lg hover:bg-slate-50"
            >
              断开连接
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="text-slate-500">未连接钱包</div>
            <ConnectButton />
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-50 rounded-xl">
        <h3 className="font-medium text-slate-900 mb-2">说明</h3>
        <ul className="text-sm text-slate-600 space-y-1">
          <li>* 钱包通过 SIWE 登录或手动连接与账户关联</li>
          <li>* 钱包用于 DID 相关操作的签名</li>
          <li>* 断开连接不会影响已创建的 DID</li>
        </ul>
      </div>
    </div>
  )
}
