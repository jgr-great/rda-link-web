import { useState, useEffect, useCallback } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminScopesApi } from '@/api/admin'
import type { Scope, ScopeType } from '@/types/identity'
import { OverviewTab } from './scope-detail/OverviewTab'
import { ProjectsTab } from './scope-detail/ProjectsTab'
import { RolesTab } from './scope-detail/RolesTab'
import { MembersTab } from './scope-detail/MembersTab'
import { InvitesTab } from './scope-detail/InvitesTab'

type TabId = 'overview' | 'projects' | 'roles' | 'members' | 'invites'

const baseTabs: { id: TabId; label: string }[] = [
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

export function ScopeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [scope, setScope] = useState<Scope | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const [showCreateChild, setShowCreateChild] = useState(false)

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

  const childType = scope.type === 'platform' ? 'organization' : 'project'
  const tabs: { id: TabId; label: string }[] =
    scope.type === 'organization'
      ? [baseTabs[0], { id: 'projects', label: '项目' }, ...baseTabs.slice(1)]
      : baseTabs

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/admin/scopes" className="text-sm text-blue-600 hover:text-blue-700">
          ← Scope 管理
        </Link>
        <span className="text-slate-300">/</span>
        <h2 className="text-xl font-bold text-slate-900">{scope.name}</h2>
        <span className={`text-xs font-medium px-2 py-0.5 rounded border ${
          scope.type === 'organization'
            ? 'bg-blue-50 text-blue-700 border-blue-200'
            : scope.type === 'platform'
              ? 'bg-purple-50 text-purple-700 border-purple-200'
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
          onDeleted={() => navigate('/admin/scopes')}
          basePath="/admin/scopes"
          onCreateChild={scope.type !== 'project' ? () => setShowCreateChild(true) : undefined}
        />
      )}
      {activeTab === 'projects' && scope.type === 'organization' && (
        <ProjectsTab
          scopeId={scope.id}
          scope={scope}
          onUpdated={fetchScope}
          onCreateChild={() => setShowCreateChild(true)}
          basePath="/admin/scopes"
        />
      )}
      {activeTab === 'roles' && <RolesTab scopeId={scope.id} scopeType={scope.type} />}
      {activeTab === 'members' && <MembersTab scopeId={scope.id} />}
      {activeTab === 'invites' && <InvitesTab scopeId={scope.id} />}

      {showCreateChild && (
        <CreateChildModal
          parentId={scope.id}
          type={childType as 'organization' | 'project'}
          onClose={() => setShowCreateChild(false)}
          onSuccess={() => {
            setShowCreateChild(false)
            fetchScope()
          }}
        />
      )}
    </div>
  )
}

function CreateChildModal({
  parentId,
  type,
  onClose,
  onSuccess,
}: {
  parentId: string
  type: 'organization' | 'project'
  onClose: () => void
  onSuccess: () => void
}) {
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const typeLabel = type === 'organization' ? '组织' : '项目'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !slug.trim()) return
    try {
      setSubmitting(true)
      setError(null)
      await adminScopesApi.create({
        name: name.trim(),
        slug: slug.trim(),
        type,
        description: description.trim(),
        parent_id: parentId,
      })
      onSuccess()
    } catch (err: any) {
      setError(err.message || '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`创建${typeLabel}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={type === 'organization' ? '如: ACME 集团' : '如: 基金一号'}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">标识符</label>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
            placeholder={type === 'organization' ? '如: org-acme' : '如: fund-alpha'}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={`简要描述该${typeLabel}`}
            rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>
        <ModalActions>
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">
            取消
          </button>
          <button type="submit" disabled={submitting || !name.trim() || !slug.trim()} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors">
            {submitting ? '创建中...' : `创建${typeLabel}`}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}
