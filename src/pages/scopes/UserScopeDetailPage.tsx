import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminScopesApi } from '@/api/admin'
import type { Scope, ScopeType } from '@/types/identity'
import { OverviewTab } from '../admin/scope-detail/OverviewTab'
import { RolesTab } from '../admin/scope-detail/RolesTab'
import { MembersTab } from '../admin/scope-detail/MembersTab'
import { InvitesTab } from '../admin/scope-detail/InvitesTab'

type TabId = 'overview' | 'roles' | 'members' | 'invites'

const tabs: { id: TabId; label: string }[] = [
  { id: 'overview', label: '概览' },
  { id: 'roles', label: '角色管理' },
  { id: 'members', label: '成员' },
  { id: 'invites', label: '邀请链接' },
]

const scopeTypeLabels: Record<ScopeType, string> = {
  platform: '平台',
  organization: '组织',
  project: '项目',
}

export function UserScopeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [scope, setScope] = useState<Scope | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('overview')

  const fetchScope = useCallback(async () => {
    if (!id) return
    try {
      setLoading(true)
      const data = await adminScopesApi.get(id)
      setScope(data)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchScope() }, [fetchScope])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert message={error} />
  if (!scope) return <ErrorAlert message="Scope 不存在" />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/scopes" className="text-sm text-blue-600 hover:text-blue-700">
          ← 组织管理
        </Link>
        <span className="text-slate-300">/</span>
        <h2 className="text-xl font-bold text-slate-900">{scope.name}</h2>
        <span className={`text-xs font-medium px-2 py-0.5 rounded border ${
          scope.type === 'organization'
            ? 'bg-blue-50 text-blue-700 border-blue-200'
            : 'bg-green-50 text-green-700 border-green-200'
        }`}>
          {scopeTypeLabels[scope.type]}
        </span>
      </div>

      <div className="border-b border-slate-200">
        <div className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'overview' && (
        <OverviewTab
          scope={scope}
          onUpdated={fetchScope}
          onDeleted={() => navigate('/scopes')}
          basePath="/scopes"
        />
      )}
      {activeTab === 'roles' && <RolesTab scopeId={scope.id} mode="user" />}
      {activeTab === 'members' && <MembersTab scopeId={scope.id} />}
      {activeTab === 'invites' && <InvitesTab scopeId={scope.id} />}
    </div>
  )
}
