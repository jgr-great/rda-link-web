import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { identityApi } from '@/api'
import type { IdentityResponse } from '@/types'

export function AccountPage() {
  const { isLoggedIn, identity, did, hasDID, identityLevel, walletAddress, isWalletConnected } = useAuthStore()
  const [profile, setProfile] = useState<IdentityResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false)
      return
    }

    const fetchProfile = async () => {
      try {
        const data = await identityApi.getMe()
        setProfile(data)
        setDisplayName(data.display_name || '')
      } catch (err: any) {
        setError(err.message || '加载个人信息失败')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [isLoggedIn])

  if (!isLoggedIn || !identity) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">请先登录</h1>
        <p className="text-slate-500">登录后查看账户信息</p>
      </div>
    )
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    try {
      const updated = await identityApi.patchMe({ display_name: displayName })
      setProfile(updated)
      setEditing(false)
      setSuccess('个人信息已更新')
    } catch (err: any) {
      setError(err.message || '更新失败')
    }
  }

  const handleUnbindDID = async () => {
    if (!confirm('确定要解绑 DID 吗？')) return

    setError('')
    setSuccess('')

    try {
      await identityApi.unbindMyDID()
      useAuthStore.getState().clearDID()
      setSuccess('DID 已解绑')
    } catch (err: any) {
      setError(err.message || '解绑失败')
    }
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">账户设置</h1>
        <p className="text-slate-500 mt-1">管理您的账户信息</p>
      </div>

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

      {loading ? (
        <div className="text-center py-8 text-slate-500">加载中...</div>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">基本信息</h2>
              {!editing && (
                <button
                  onClick={() => setEditing(true)}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  编辑
                </button>
              )}
            </div>

            {editing ? (
              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    显示名称
                  </label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false)
                      setDisplayName(profile?.display_name || '')
                    }}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
                  >
                    取消
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    保存
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <InfoField label="显示名称" value={profile?.display_name || identity.display_name || '-'} />
                <InfoField label="邮箱" value={profile?.email || '-'} />
                <InfoField label="身份类型" value={identity.type} />
                {profile?.created_at && (
                  <InfoField
                    label="注册时间"
                    value={new Date(profile.created_at).toLocaleString('zh-CN')}
                  />
                )}
              </div>
            )}
          </div>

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
                <div className="p-4 bg-slate-50 rounded-lg">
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
                      管理钱包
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
                    <div className="flex gap-2">
                      <Link
                        to={`/did/${encodeURIComponent(did)}`}
                        className="text-sm text-green-700 hover:text-green-800"
                      >
                        查看详情
                      </Link>
                      <button
                        onClick={handleUnbindDID}
                        className="text-sm text-red-600 hover:text-red-700"
                      >
                        解绑
                      </button>
                    </div>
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
            </div>
          </div>
        </>
      )}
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
