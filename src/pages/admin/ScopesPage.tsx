import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminScopesApi } from '@/api/admin'
import { EditScopeModal } from './scope-detail/EditScopeModal'
import type { Scope, ScopeType } from '@/types/identity'

const scopeTypeLabels: Record<ScopeType, string> = {
  platform: '平台',
  organization: '组织',
  project: '项目',
}

const scopeTypeBadgeClasses: Record<ScopeType, string> = {
  platform: 'bg-purple-50 text-purple-700 border-purple-200',
  organization: 'bg-blue-50 text-blue-700 border-blue-200',
  project: 'bg-green-50 text-green-700 border-green-200',
}

export function ScopesPage() {
  const [scopes, setScopes] = useState<Scope[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [createTarget, setCreateTarget] = useState<{ parentId: string; type: 'organization' | 'project' } | null>(null)
  const [editTarget, setEditTarget] = useState<Scope | null>(null)

  const fetchScopes = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await adminScopesApi.list()
      setScopes(data)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchScopes() }, [])

  const platformScope = scopes.find((s) => s.type === 'platform')
  const orgScopes = scopes.filter((s) => s.type === 'organization')

  const getProjectsForOrg = (orgId: string) =>
    scopes.filter((s) => s.type === 'project' && s.parent_id === orgId)

  const handleDeleteScope = async (scope: Scope) => {
    try {
      await adminScopesApi.remove(scope.id)
      fetchScopes()
    } catch (err: any) {
      setError(err.message || '删除失败')
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Scope 管理</h2>
          <p className="text-sm text-slate-500 mt-1">固定三层：平台 → 组织 → 项目</p>
        </div>
        {platformScope && (
          <button
            onClick={() => setCreateTarget({ parentId: platformScope.id, type: 'organization' })}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            + 创建组织
          </button>
        )}
      </div>

      {error && <ErrorAlert message={error} />}

      <Card padding="none">
        <div className="p-4">
          {/* Platform root */}
          {platformScope && (
            <div className="space-y-1">
              <ScopeTreeNode
                scope={platformScope}
                depth={0}
                onEdit={setEditTarget}
                onDelete={handleDeleteScope}
              />

              {orgScopes.length === 0 ? (
                <div className="ml-8 py-4 text-sm text-slate-400">暂无组织</div>
              ) : (
                orgScopes.map((org) => (
                  <div key={org.id}>
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <ScopeTreeNode
                          scope={org}
                          depth={1}
                          hasChildren={getProjectsForOrg(org.id).length > 0}
                          onEdit={setEditTarget}
                          onDelete={handleDeleteScope}
                        />
                      </div>
                      <button
                        onClick={() => setCreateTarget({ parentId: org.id, type: 'project' })}
                        className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors shrink-0"
                      >
                        + 创建项目
                      </button>
                    </div>

                    {getProjectsForOrg(org.id).map((proj) => (
                      <ScopeTreeNode
                        key={proj.id}
                        scope={proj}
                        depth={2}
                        onEdit={setEditTarget}
                        onDelete={handleDeleteScope}
                      />
                    ))}
                  </div>
                ))
              )}
            </div>
          )}

          {!platformScope && (
            <div className="text-center py-8 text-slate-500">
              未找到平台 Scope，请检查系统初始化
            </div>
          )}
        </div>
      </Card>

      {createTarget && (
        <CreateScopeModal
          parentId={createTarget.parentId}
          type={createTarget.type}
          onClose={() => setCreateTarget(null)}
          onSuccess={() => {
            setCreateTarget(null)
            fetchScopes()
          }}
        />
      )}

      {editTarget && (
        <EditScopeModal
          scope={editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={() => {
            setEditTarget(null)
            fetchScopes()
          }}
        />
      )}
    </div>
  )
}

function ScopeTreeNode({
  scope,
  depth,
  hasChildren,
  onEdit,
  onDelete,
}: {
  scope: Scope
  depth: number
  hasChildren?: boolean
  onEdit: (scope: Scope) => void
  onDelete: (scope: Scope) => void
}) {
  const indent = depth * 24

  const handleDelete = async () => {
    const warning = hasChildren
      ? `该 Scope 下还有子项目，确定删除 "${scope.name}"？此操作不可恢复。`
      : `确定删除 Scope "${scope.name}"？此操作不可恢复。`
    if (!confirm(warning)) return
    onDelete(scope)
  }

  return (
    <div
      className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-50 transition-colors group"
      style={{ paddingLeft: `${12 + indent}px` }}
    >
      {depth > 0 && (
        <span className="text-slate-300 text-sm">
          {depth === 1 ? '├─' : '└─'}
        </span>
      )}

      <span className={`text-xs font-medium px-2 py-0.5 rounded border ${scopeTypeBadgeClasses[scope.type]}`}>
        {scopeTypeLabels[scope.type]}
      </span>

      <span className="text-sm font-medium text-slate-900">{scope.name}</span>
      <span className="text-xs font-mono text-slate-400">{scope.slug}</span>

      {scope.type !== 'platform' && (
        <div className="flex items-center gap-2 ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(scope)}
            className="text-xs text-slate-500 hover:text-blue-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
          >
            编辑
          </button>
          <button
            onClick={handleDelete}
            className="text-xs text-slate-500 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition-colors"
          >
            删除
          </button>
          <Link
            to={`/admin/scopes/${scope.id}`}
            className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
          >
            详情 →
          </Link>
        </div>
      )}
    </div>
  )
}

// ─── Create Scope Modal ──────────────────────────────────────────────

function CreateScopeModal({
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
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting || !name.trim() || !slug.trim()}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? '创建中...' : `创建${typeLabel}`}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}
