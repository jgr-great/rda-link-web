import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useConnection } from 'wagmi'
import { useAuthStore } from '@/stores/auth'

export function ConnectWalletPage() {
  const navigate = useNavigate()
  const { isLoggedIn, hasDID, connectWallet } = useAuthStore()
  const { address, isConnected, chainId } = useConnection()

  // Sync wallet connection to auth store
  useEffect(() => {
    if (isConnected && address && chainId) {
      connectWallet(address, chainId)
      
      // Navigate to next step
      if (hasDID) {
        navigate('/')
      } else {
        navigate('/did/create')
      }
    }
  }, [isConnected, address, chainId, hasDID, navigate, connectWallet])

  if (!isLoggedIn) {
    return (
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
          <div className="text-4xl mb-4">🔐</div>
          <h1 className="text-xl font-bold text-slate-900 mb-2">请先登录</h1>
          <p className="text-slate-500 mb-6">连接钱包前需要先登录账户</p>
          <a
            href="/login"
            className="inline-block px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            前往登录
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-slate-900">连接钱包</h1>
          <p className="text-slate-500 mt-2">
            连接您的钱包以创建 DID 并解锁完整功能
          </p>
        </div>

        {/* RainbowKit Connect Button */}
        <div className="flex justify-center mb-6">
          <ConnectButton.Custom>
            {({
              account,
              chain,
              openAccountModal,
              openChainModal,
              openConnectModal,
              mounted,
            }) => {
              const ready = mounted
              const connected = ready && account && chain

              return (
                <div
                  {...(!ready && {
                    'aria-hidden': true,
                    style: {
                      opacity: 0,
                      pointerEvents: 'none',
                      userSelect: 'none',
                    },
                  })}
                  className="w-full"
                >
                  {(() => {
                    if (!connected) {
                      return (
                        <button
                          onClick={openConnectModal}
                          className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          连接钱包
                        </button>
                      )
                    }

                    if (chain.unsupported) {
                      return (
                        <button
                          onClick={openChainModal}
                          className="w-full py-3 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700"
                        >
                          切换网络
                        </button>
                      )
                    }

                    return (
                      <div className="space-y-3">
                        <button
                          onClick={openChainModal}
                          className="w-full flex items-center justify-center gap-2 py-3 bg-slate-100 rounded-lg hover:bg-slate-200"
                        >
                          {chain.hasIcon && chain.iconUrl && (
                            <img
                              src={chain.iconUrl}
                              alt={chain.name ?? 'Chain'}
                              className="w-5 h-5"
                            />
                          )}
                          {chain.name}
                        </button>

                        <button
                          onClick={openAccountModal}
                          className="w-full py-3 bg-slate-100 rounded-lg hover:bg-slate-200 font-mono text-sm"
                        >
                          {account.displayName}
                        </button>
                      </div>
                    )
                  })()}
                </div>
              )
            }}
          </ConnectButton.Custom>
        </div>

        <div className="p-4 bg-slate-50 rounded-xl">
          <h3 className="font-medium text-slate-900 mb-2">为什么需要连接钱包？</h3>
          <ul className="text-sm text-slate-600 space-y-1">
            <li>• 钱包用于生成您的去中心化身份 (DID)</li>
            <li>• 私钥由您自己掌控，平台无法访问</li>
            <li>• 所有操作需要您的签名确认</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
