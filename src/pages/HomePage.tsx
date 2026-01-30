import { Link } from 'react-router-dom'
import { useWalletSync } from '@/hooks/useWalletSync'
import { useAuthStore } from '@/stores/auth'
import { capabilityInfo } from '@/services/mock/data'

export function HomePage() {
  const { isLoggedIn, identityLevel, did, didDocument, capabilities, user } = useAuthStore()
  const { address, isConnected } = useWalletSync()

  return (
    <div className="max-w-4xl mx-auto">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          欢迎使用 RDA Link
        </h1>
        <p className="text-slate-600">
          基于 NATP 协议的 RWA 资产管理平台
        </p>
      </div>

      {/* Identity Progress */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-8">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          身份进度
        </h2>
        <div className="flex items-center gap-4">
          {/* Step 1: Login */}
          <StepIndicator
            step={1}
            title="登录账户"
            completed={isLoggedIn}
            active={!isLoggedIn}
            href="/login"
          />
          <StepConnector completed={isLoggedIn} />

          {/* Step 2: Connect Wallet */}
          <StepIndicator
            step={2}
            title="连接钱包"
            completed={identityLevel >= 1}
            active={isLoggedIn && identityLevel < 1}
            href="/connect-wallet"
          />
          <StepConnector completed={identityLevel >= 1} />

          {/* Step 3: Create DID */}
          <StepIndicator
            step={3}
            title="创建 DID"
            completed={identityLevel >= 2}
            active={identityLevel === 1}
            href="/did/create"
          />
          <StepConnector completed={identityLevel >= 2} />

          {/* Step 4: Upgrade */}
          <StepIndicator
            step={4}
            title="升级能力"
            completed={identityLevel >= 3}
            active={identityLevel === 2}
            href="/did/upgrade"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <QuickActionCard
          title="DID 管理"
          description="创建和管理你的去中心化身份"
          href="/did"
          icon="🆔"
        />
        <QuickActionCard
          title="浏览资产"
          description="查看平台上的 RWA 资产"
          href="/assets"
          icon="📦"
          disabled={!isLoggedIn}
        />
        <QuickActionCard
          title="能力升级"
          description="解锁更多功能和权限"
          href="/did/upgrade"
          icon="⬆️"
          disabled={identityLevel < 2}
        />
      </div>

      {/* Current User Identity Card */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">
          我的身份
        </h2>
        
        {!isLoggedIn ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">👤</div>
            <p className="text-slate-500 mb-4">登录后查看您的身份信息</p>
            <Link
              to="/login"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              登录
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {/* User Info */}
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-xl">
                👤
              </div>
              <div className="flex-1">
                <div className="font-medium text-slate-900">{user?.email}</div>
                <div className="text-sm text-slate-500">Web2 账户</div>
              </div>
              <LevelBadge level={identityLevel} />
            </div>

            {/* Wallet Info */}
            <div className="flex items-center gap-4 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center text-xl">
                👛
              </div>
              <div className="flex-1">
                {isConnected && address ? (
                  <>
                    <div className="font-mono text-sm text-slate-900">
                      {address.slice(0, 6)}...{address.slice(-4)}
                    </div>
                    <div className="text-sm text-green-600">已连接</div>
                  </>
                ) : (
                  <>
                    <div className="text-slate-500">未连接钱包</div>
                    <Link to="/connect-wallet" className="text-sm text-blue-600 hover:text-blue-700">
                      立即连接
                    </Link>
                  </>
                )}
              </div>
            </div>

            {/* DID Info */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-xl">
                🆔
              </div>
              <div className="flex-1">
                {did ? (
                  <>
                    <div className="font-mono text-sm text-slate-900 break-all">{did}</div>
                    <div className="text-sm text-slate-500 mt-1">
                      角色: {didDocument?.natp?.role || 'INVESTOR'}
                    </div>
                    <Link
                      to={`/did/${encodeURIComponent(did)}`}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      查看详情 →
                    </Link>
                  </>
                ) : isConnected ? (
                  <>
                    <div className="text-slate-500">未创建 DID</div>
                    <Link to="/did/create" className="text-sm text-blue-600 hover:text-blue-700">
                      立即创建
                    </Link>
                  </>
                ) : (
                  <div className="text-slate-400">请先连接钱包</div>
                )}
              </div>
            </div>

            {/* Capabilities */}
            {did && capabilities.length > 0 && (
              <div className="pt-4 border-t border-slate-100">
                <div className="text-sm font-medium text-slate-700 mb-2">当前能力</div>
                <div className="flex flex-wrap gap-2">
                  {capabilities.map((cap) => {
                    const info = capabilityInfo[cap]
                    if (!info) return null
                    return (
                      <span
                        key={cap}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-green-50 text-green-700 text-xs rounded-full"
                      >
                        {info.icon} {info.name}
                      </span>
                    )
                  })}
                </div>
                <Link
                  to="/did/upgrade"
                  className="inline-block mt-3 text-sm text-blue-600 hover:text-blue-700"
                >
                  升级更多能力 →
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

function StepIndicator({
  step,
  title,
  completed,
  active,
  href,
}: {
  step: number
  title: string
  completed: boolean
  active: boolean
  href: string
}) {
  const content = (
    <div className="flex flex-col items-center">
      <div
        className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${
          completed
            ? 'bg-green-500 text-white'
            : active
            ? 'bg-blue-500 text-white'
            : 'bg-slate-200 text-slate-500'
        }`}
      >
        {completed ? '✓' : step}
      </div>
      <span
        className={`mt-2 text-sm ${
          active ? 'text-blue-600 font-medium' : 'text-slate-500'
        }`}
      >
        {title}
      </span>
    </div>
  )

  if (active) {
    return (
      <Link to={href} className="hover:opacity-80">
        {content}
      </Link>
    )
  }

  return content
}

function StepConnector({ completed }: { completed: boolean }) {
  return (
    <div
      className={`flex-1 h-0.5 ${completed ? 'bg-green-500' : 'bg-slate-200'}`}
    />
  )
}

function LevelBadge({ level }: { level: number }) {
  const config = {
    0: { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Level 0' },
    1: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Level 1' },
    2: { bg: 'bg-green-100', text: 'text-green-700', label: 'Level 2' },
    3: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Level 3' },
  }[level] || { bg: 'bg-slate-100', text: 'text-slate-600', label: `Level ${level}` }

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  )
}

function QuickActionCard({
  title,
  description,
  href,
  icon,
  disabled,
}: {
  title: string
  description: string
  href: string
  icon: string
  disabled?: boolean
}) {
  const content = (
    <div
      className={`bg-white rounded-xl border border-slate-200 p-6 ${
        disabled ? 'opacity-50' : 'hover:border-blue-300 hover:shadow-sm'
      } transition-all`}
    >
      <div className="text-2xl mb-3">{icon}</div>
      <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>
      <p className="text-sm text-slate-500">{description}</p>
    </div>
  )

  if (disabled) {
    return <div className="cursor-not-allowed">{content}</div>
  }

  return <Link to={href}>{content}</Link>
}
