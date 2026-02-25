import { useState, useEffect, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useConnection, useSignMessage } from 'wagmi'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/api'
import type { LoginResponse } from '@rda-link/shared/api/types'

type LoginTab = 'password' | 'wallet'
type LoginFn = (response: LoginResponse) => void

function PasswordLoginForm({
  login,
  navigate,
}: {
  login: LoginFn
  navigate: ReturnType<typeof useNavigate>
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await authApi.loginPassword({ username: email, password })
      login(response)
      navigate('/')
    } catch (err: any) {
      const status = err?.response?.status
      if (status === 401) {
        setError('邮箱或密码错误')
      } else {
        setError(err?.response?.data?.message || err?.message || '登录失败，请稍后重试')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
            邮箱
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
            密码
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? '登录中...' : '登录'}
        </button>
      </form>
    </>
  )
}

type WalletStep = 'connect' | 'fetching-message' | 'signing' | 'logging-in' | 'error'

function WalletLoginForm({
  login,
  navigate,
}: {
  login: LoginFn
  navigate: ReturnType<typeof useNavigate>
}) {
  const { address, isConnected, chainId } = useConnection()
  const { signMessageAsync } = useSignMessage()
  const [step, setStep] = useState<WalletStep>('connect')
  const [error, setError] = useState('')

  const startSIWEFlow = useCallback(async () => {
    if (!address || !chainId) return

    try {
      setStep('fetching-message')
      setError('')
      const { message } = await authApi.getSIWEMessage(address, chainId)

      setStep('signing')
      const signature = await signMessageAsync({ message })

      setStep('logging-in')
      const response = await authApi.loginSIWE({ message, signature })
      login(response)
      navigate('/')
    } catch (err: any) {
      setStep('error')
      if (err?.code === 4001 || err?.name === 'UserRejectedRequestError') {
        setError('签名已取消')
      } else {
        setError(err?.response?.data?.message || err?.message || '钱包登录失败，请重试')
      }
    }
  }, [address, chainId, signMessageAsync, login, navigate])

  useEffect(() => {
    if (isConnected && address && chainId && step === 'connect') {
      startSIWEFlow()
    }
  }, [isConnected, address, chainId, step, startSIWEFlow])

  if (!isConnected) {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <p className="text-sm text-slate-500">连接你的钱包以登录</p>
        <ConnectButton />
      </div>
    )
  }

  if (step === 'error') {
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="w-full p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm text-center">
          {error}
        </div>
        <p className="text-xs text-slate-400 truncate max-w-full">{address}</p>
        <button
          onClick={() => {
            setStep('connect')
            startSIWEFlow()
          }}
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          重试
        </button>
      </div>
    )
  }

  const stepLabels: Record<Exclude<WalletStep, 'connect' | 'error'>, string> = {
    'fetching-message': '正在获取签名信息…',
    signing: '请在钱包中签名…',
    'logging-in': '正在验证签名…',
  }

  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <div className="h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-sm text-slate-600">{stepLabels[step as keyof typeof stepLabels]}</p>
      <p className="text-xs text-slate-400 truncate max-w-full">{address}</p>
    </div>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const login = useAuthStore((s) => s.login)
  const [activeTab, setActiveTab] = useState<LoginTab>('password')

  return (
    <div className="w-full max-w-md">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900">登录</h1>
          <p className="text-slate-500 mt-2">登录以访问 RDA Link 平台</p>
        </div>

        <div className="flex border-b border-slate-200 mb-6">
          <button
            className={`flex-1 pb-3 text-sm font-medium transition-colors ${
              activeTab === 'password'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
            onClick={() => setActiveTab('password')}
          >
            密码登录
          </button>
          <button
            className={`flex-1 pb-3 text-sm font-medium transition-colors ${
              activeTab === 'wallet'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-slate-500 hover:text-slate-700'
            }`}
            onClick={() => setActiveTab('wallet')}
          >
            钱包登录
          </button>
        </div>

        {activeTab === 'password' ? (
          <PasswordLoginForm login={login} navigate={navigate} />
        ) : (
          <WalletLoginForm login={login} navigate={navigate} />
        )}
      </div>

      <div className="mt-6 text-center text-sm text-slate-500">
        还没有账户？{' '}
        <Link to="/register" className="text-blue-600 hover:text-blue-700">
          注册
        </Link>
      </div>
    </div>
  )
}
