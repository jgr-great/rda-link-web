import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'

export function AccountPage() {
  const { isLoggedIn, user, did, hasDID, identityLevel, walletAddress, isWalletConnected } = useAuthStore()
  const [changingPassword, setChangingPassword] = useState(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  if (!isLoggedIn || !user) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">请先登录</h1>
        <p className="text-slate-500">登录后查看账户信息</p>
      </div>
    )
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (newPassword !== confirmPassword) {
      setError('两次输入的密码不一致')
      return
    }

    if (newPassword.length < 8) {
      setError('密码长度至少 8 个字符')
      return
    }

    try {
      // Mock: 实际会调用 API
      await new Promise((resolve) => setTimeout(resolve, 500))
      setSuccess('密码修改成功')
      setChangingPassword(false)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err: any) {
      setError(err.message || '修改失败')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">账户设置</h1>
        <p className="text-slate-500 mt-1">管理您的账户信息</p>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
          {success}
        </div>
      )}

      {/* 基本信息 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">基本信息</h2>
        <div className="grid grid-cols-2 gap-4">
          <InfoField label="邮箱" value={user.email} />
          <InfoField
            label="邮箱状态"
            value={user.emailVerified ? '已验证' : '未验证'}
            valueClass={user.emailVerified ? 'text-green-600' : 'text-amber-600'}
          />
          <InfoField
            label="注册时间"
            value={new Date(user.createdAt).toLocaleString('zh-CN')}
          />
          <InfoField
            label="最后更新"
            value={new Date(user.updatedAt).toLocaleString('zh-CN')}
          />
        </div>
      </div>

      {/* 身份信息 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">身份信息</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
            <div>
              <div className="text-sm text-slate-500">身份等级</div>
              <div className="font-medium text-slate-900">Level {identityLevel}</div>
            </div>
            <LevelBadge level={identityLevel} />
          </div>

          {isWalletConnected && walletAddress && (
            <div className="p-4 bg-slate-50 rounded-lg mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-500">已连接钱包</div>
                  <div className="font-mono text-sm text-slate-900">
                    {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </div>
                </div>
                <Link
                  to="/settings/wallets"
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  管理钱包 →
                </Link>
              </div>
            </div>
          )}

          {hasDID && did ? (
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-green-700">已创建 DID</div>
                  <div className="font-mono text-sm text-green-800 break-all">{did}</div>
                </div>
                <Link
                  to={`/did/${encodeURIComponent(did)}`}
                  className="text-sm text-green-700 hover:text-green-800"
                >
                  查看详情 →
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-slate-500">尚未创建 DID</div>
                  <div className="text-sm text-slate-600">创建 DID 后可获得完整平台功能</div>
                </div>
                <Link
                  to="/did/create"
                  className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
                >
                  创建 DID
                </Link>
              </div>
            </div>
          )}

          {user.kycStatus && (
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
              <div>
                <div className="text-sm text-slate-500">KYC 状态</div>
                <div className="font-medium text-slate-900">
                  {user.kycStatus === 'VERIFIED'
                    ? `已验证 (${user.kycLevel})`
                    : user.kycStatus === 'PENDING'
                    ? '审核中'
                    : '未验证'}
                </div>
              </div>
              {user.kycStatus !== 'VERIFIED' && (
                <Link
                  to="/did/upgrade"
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  升级
                </Link>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 修改密码 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">安全设置</h2>

        {changingPassword ? (
          <form onSubmit={handleChangePassword} className="space-y-4 max-w-md">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                当前密码
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                新密码
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                minLength={8}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                确认新密码
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setChangingPassword(false)
                  setError('')
                }}
                className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                确认修改
              </button>
            </div>
          </form>
        ) : (
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-slate-500">密码</div>
              <div className="text-slate-900">••••••••</div>
            </div>
            <button
              onClick={() => setChangingPassword(true)}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
            >
              修改密码
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

function InfoField({
  label,
  value,
  valueClass,
}: {
  label: string
  value: string
  valueClass?: string
}) {
  return (
    <div className="p-3 bg-slate-50 rounded-lg">
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-sm ${valueClass || 'text-slate-900'}`}>{value}</div>
    </div>
  )
}

function LevelBadge({ level }: { level: number }) {
  const config = {
    0: { bg: 'bg-slate-100', text: 'text-slate-600', label: 'Web2 用户' },
    1: { bg: 'bg-blue-100', text: 'text-blue-700', label: '钱包已连接' },
    2: { bg: 'bg-green-100', text: 'text-green-700', label: 'DID 已创建' },
    3: { bg: 'bg-purple-100', text: 'text-purple-700', label: '已认证' },
  }[level] || { bg: 'bg-slate-100', text: 'text-slate-600', label: `Level ${level}` }

  return (
    <span className={`px-3 py-1 text-sm font-medium rounded-full ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  )
}
