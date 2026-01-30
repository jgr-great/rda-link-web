import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { capabilityInfo } from '@/services/mock/data'
import type { DIDCapability } from '@/types'

// Mock: 能力申请记录
const MOCK_APPLICATIONS = [
  { id: 'app-1', type: 'KYC', label: 'KYC 基础认证', status: 'PENDING' as const, appliedAt: '2025-01-20' },
  { id: 'app-2', type: 'EXPERT', label: '专家资质认证', status: 'APPROVED' as const, appliedAt: '2025-01-15', resolvedAt: '2025-01-18' },
]

export function CapabilitiesPage() {
  const { isLoggedIn, hasDID, did, capabilities, identityLevel } = useAuthStore()

  if (!isLoggedIn) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">请先登录</h1>
        <p className="text-slate-500">登录后查看您的能力</p>
      </div>
    )
  }

  if (!hasDID) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🆔</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">请先创建 DID</h1>
        <p className="text-slate-500 mb-6">创建 DID 后即可获得基础能力</p>
        <Link
          to="/did/create"
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
        >
          创建 DID
        </Link>
      </div>
    )
  }

  const hasCapability = (cap: DIDCapability) => capabilities.includes(cap)

  // 按类型分组
  const basicCapabilities: DIDCapability[] = ['TICKET_REQUEST', 'ASSET_VIEW']
  const investCapabilities: DIDCapability[] = ['ASSET_INVEST', 'ASSET_INVEST_ACCREDITED']
  const expertCapabilities: DIDCapability[] = ['AUDIT_ATTEST']
  const institutionCapabilities: DIDCapability[] = ['ASSET_ISSUE', 'ASSET_HOST', 'TICKET_ISSUE', 'TICKET_VERIFY']

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">我的能力</h1>
        <p className="text-slate-500 mt-1">查看已解锁的能力和升级选项</p>
      </div>

      {/* 当前 DID */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm text-slate-500">当前 DID</div>
            <div className="font-mono text-sm text-slate-900">{did}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
              Level {identityLevel}
            </span>
            <Link
              to="/did/upgrade"
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              升级能力 →
            </Link>
          </div>
        </div>
      </div>

      {/* 申请记录 */}
      {MOCK_APPLICATIONS.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">申请记录</h2>
          <div className="space-y-3">
            {MOCK_APPLICATIONS.map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between p-4 rounded-lg border border-slate-200"
              >
                <div>
                  <div className="font-medium text-slate-900">{app.label}</div>
                  <div className="text-sm text-slate-500">
                    申请时间: {app.appliedAt}
                    {app.resolvedAt && ` · 处理时间: ${app.resolvedAt}`}
                  </div>
                </div>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${
                    app.status === 'PENDING'
                      ? 'bg-amber-100 text-amber-700'
                      : app.status === 'APPROVED'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                  }`}
                >
                  {app.status === 'PENDING' ? '审核中' : app.status === 'APPROVED' ? '已通过' : '已拒绝'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 能力统计 */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <StatCard
          label="已解锁"
          value={capabilities.length}
          total={Object.keys(capabilityInfo).length}
          color="green"
        />
        <StatCard
          label="可升级"
          value={Object.keys(capabilityInfo).length - capabilities.length}
          color="blue"
        />
        <StatCard label="身份等级" value={`Level ${identityLevel}`} color="purple" />
      </div>

      {/* 能力分组 */}
      <div className="space-y-6">
        <CapabilityGroup
          title="基础能力"
          description="创建 DID 即可获得"
          capabilities={basicCapabilities}
          hasCapability={hasCapability}
        />

        <CapabilityGroup
          title="投资能力"
          description="完成 KYC 认证后解锁"
          capabilities={investCapabilities}
          hasCapability={hasCapability}
          upgradeLink="/did/upgrade"
        />

        <CapabilityGroup
          title="专家能力"
          description="完成专家资质认证后解锁"
          capabilities={expertCapabilities}
          hasCapability={hasCapability}
          upgradeLink="/did/upgrade"
        />

        <CapabilityGroup
          title="机构能力"
          description="注册为机构节点后解锁"
          capabilities={institutionCapabilities}
          hasCapability={hasCapability}
        />
      </div>
    </div>
  )
}

function StatCard({
  label,
  value,
  total,
  color,
}: {
  label: string
  value: number | string
  total?: number
  color: 'green' | 'blue' | 'purple'
}) {
  const colorClasses = {
    green: 'bg-green-50 border-green-200',
    blue: 'bg-blue-50 border-blue-200',
    purple: 'bg-purple-50 border-purple-200',
  }[color]

  const textColor = {
    green: 'text-green-700',
    blue: 'text-blue-700',
    purple: 'text-purple-700',
  }[color]

  return (
    <div className={`rounded-xl border p-4 ${colorClasses}`}>
      <div className="text-sm text-slate-500">{label}</div>
      <div className={`text-2xl font-bold ${textColor}`}>
        {value}
        {total !== undefined && (
          <span className="text-sm font-normal text-slate-400">/{total}</span>
        )}
      </div>
    </div>
  )
}

function CapabilityGroup({
  title,
  description,
  capabilities,
  hasCapability,
  upgradeLink,
}: {
  title: string
  description: string
  capabilities: DIDCapability[]
  hasCapability: (cap: DIDCapability) => boolean
  upgradeLink?: string
}) {
  const unlockedCount = capabilities.filter(hasCapability).length
  const allUnlocked = unlockedCount === capabilities.length

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500">
            {unlockedCount}/{capabilities.length}
          </span>
          {!allUnlocked && upgradeLink && (
            <Link
              to={upgradeLink}
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700"
            >
              升级
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {capabilities.map((cap) => {
          const info = capabilityInfo[cap]
          if (!info) return null
          const unlocked = hasCapability(cap)

          return (
            <div
              key={cap}
              className={`p-4 rounded-lg border ${
                unlocked
                  ? 'bg-green-50 border-green-200'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{info.icon}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-medium ${
                        unlocked ? 'text-green-800' : 'text-slate-700'
                      }`}
                    >
                      {info.name}
                    </span>
                    {unlocked && <span className="text-green-500">✓</span>}
                    {!unlocked && (
                      <span className="text-xs bg-slate-200 text-slate-500 px-1.5 py-0.5 rounded">
                        🔒
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-500 mt-0.5">
                    {info.description}
                  </div>
                  {!unlocked && (
                    <div className="text-xs text-slate-400 mt-1">
                      {info.requirement}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
