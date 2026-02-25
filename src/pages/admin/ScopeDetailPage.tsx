import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminScopesApi, adminInvitesApi } from '@/api/admin'
import type { Scope, ScopeIdentityType, ScopeMember, Invite } from '@/types/identity'

type TabId = 'overview' | 'identity-types' | 'members' | 'invites'

const tabs: { id: TabId; label: string }[] = [
  { id: 'overview', label: '概览' },
  { id: 'identity-types', label: '身份类型' },
  { id: 'members', label: '成员' },
  { id: 'invites', label: '邀请链接' },
]

const scopeTypeLabels = { platform: '平台', organization: '组织', project: '项目' } as const

export function ScopeDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [scope, setScope] = useState<Scope | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<TabId>('overview')

  useEffect(() => {
    if (!id) return
    ;(async () => {
      try {
        setLoading(true)
        const data = await adminScopesApi.get(id)
        setScope(data)
      } catch (err: any) {
        setError(err.message || '加载失败')
      } finally {
        setLoading(false)
      }
    })()
  }, [id])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert message={error} />
  if (!scope) return <ErrorAlert message="Scope 不存在" />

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
            : 'bg-green-50 text-green-700 border-green-200'
        }`}>
          {scopeTypeLabels[scope.type]}
        </span>
      </div>

      {/* Tabs */}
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

      {activeTab === 'overview' && <OverviewTab scope={scope} />}
      {activeTab === 'identity-types' && <IdentityTypesTab scopeId={scope.id} scopeType={scope.type} />}
      {activeTab === 'members' && <MembersTab scopeId={scope.id} />}
      {activeTab === 'invites' && <InvitesTab scopeId={scope.id} />}
    </div>
  )
}

// ─── Overview Tab ───────────────────────────────────────────────────

function OverviewTab({ scope }: { scope: Scope }) {
  return (
    <Card>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-sm text-slate-500">类型</div>
          <div className="text-sm font-medium text-slate-900">{scopeTypeLabels[scope.type]}</div>
        </div>
        <div>
          <div className="text-sm text-slate-500">标识符</div>
          <div className="text-sm font-mono text-slate-900">{scope.slug}</div>
        </div>
        <div className="col-span-2">
          <div className="text-sm text-slate-500">描述</div>
          <div className="text-sm text-slate-900">{scope.description || '无描述'}</div>
        </div>
        <div>
          <div className="text-sm text-slate-500">创建时间</div>
          <div className="text-sm text-slate-900">{new Date(scope.created_at).toLocaleDateString()}</div>
        </div>
      </div>

      {scope.children && scope.children.length > 0 && (
        <div className="mt-6 pt-6 border-t border-slate-200">
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            {scope.type === 'organization' ? '子项目' : '子 Scope'}
          </h3>
          <div className="space-y-2">
            {scope.children.map((child) => (
              <Link
                key={child.id}
                to={`/admin/scopes/${child.id}`}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <span className="text-sm font-medium text-slate-900">{child.name}</span>
                <span className="text-xs font-mono text-slate-400">{child.slug}</span>
                <span className="ml-auto text-xs text-blue-600">详情 →</span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </Card>
  )
}

// ─── Identity Types Tab ─────────────────────────────────────────────

function IdentityTypesTab({ scopeId, scopeType }: { scopeId: string; scopeType: string }) {
  const [types, setTypes] = useState<ScopeIdentityType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showPermissions, setShowPermissions] = useState<ScopeIdentityType | null>(null)

  const fetchTypes = async () => {
    try {
      setLoading(true)
      const data = await adminScopesApi.listIdentityTypes(scopeId)
      setTypes(data)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTypes() }, [scopeId])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert message={error} />

  const platformTypes = types.filter((t) => t.source === 'platform')
  const parentTypes = types.filter((t) => t.source === 'parent')
  const localTypes = types.filter((t) => t.source === 'local')

  const sourceLabels = { platform: '平台', parent: '组织', local: '本地' } as const
  const sourceBadgeClasses = {
    platform: 'bg-purple-50 text-purple-600',
    parent: 'bg-blue-50 text-blue-600',
    local: 'bg-green-50 text-green-600',
  }

  const renderTypeCard = (st: ScopeIdentityType) => (
    <div key={st.id} className="flex items-start justify-between p-4 border border-slate-200 rounded-lg">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-semibold text-slate-900">{st.identity_type.name}</span>
          <span className={`text-xs px-1.5 py-0.5 rounded ${sourceBadgeClasses[st.source]}`}>
            {sourceLabels[st.source]}
          </span>
          {st.permissions_customized && (
            <span className="text-xs text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">已定制</span>
          )}
        </div>
        <div className="text-xs text-slate-500">
          权限: {st.effective_permissions.length > 0
            ? st.effective_permissions.join(', ')
            : '使用上级默认'}
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-3">
        <button
          onClick={() => setShowPermissions(st)}
          className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
        >
          定制权限
        </button>
        {st.permissions_customized && (
          <button
            onClick={async () => {
              await adminScopesApi.resetPermissions(scopeId, st.id)
              fetchTypes()
            }}
            className="text-xs text-slate-500 hover:text-slate-700 px-2 py-1 rounded hover:bg-slate-100 transition-colors"
          >
            恢复默认
          </button>
        )}
        {st.source === 'local' && (
          <button
            onClick={async () => {
              if (!confirm('确定删除？')) return
              await adminScopesApi.removeIdentityType(scopeId, st.id)
              fetchTypes()
            }}
            className="text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
          >
            删除
          </button>
        )}
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {platformTypes.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-500 mb-3">继承自平台</h3>
          <div className="space-y-3">{platformTypes.map(renderTypeCard)}</div>
        </div>
      )}

      {scopeType === 'project' && parentTypes.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-500 mb-3">继承自组织</h3>
          <div className="space-y-3">{parentTypes.map(renderTypeCard)}</div>
        </div>
      )}

      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-500">本 Scope 专属</h3>
          <CreateLocalTypeButton scopeId={scopeId} onSuccess={fetchTypes} />
        </div>
        {localTypes.length > 0 ? (
          <div className="space-y-3">{localTypes.map(renderTypeCard)}</div>
        ) : (
          <div className="text-sm text-slate-400 py-4 text-center border border-dashed border-slate-200 rounded-lg">
            暂无专属身份类型
          </div>
        )}
      </div>

      {showPermissions && (
        <PermissionsModal
          scopeId={scopeId}
          scopeType={showPermissions}
          onClose={() => setShowPermissions(null)}
          onSuccess={() => {
            setShowPermissions(null)
            fetchTypes()
          }}
        />
      )}
    </div>
  )
}

function CreateLocalTypeButton({ scopeId, onSuccess }: { scopeId: string; onSuccess: () => void }) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [permissions, setPermissions] = useState('')
  const [allowSelfApply, setAllowSelfApply] = useState(true)
  const [requireApproval, setRequireApproval] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError(null)
      await adminScopesApi.createIdentityType(scopeId, {
        name: name.trim(),
        slug: slug.trim(),
        description: description.trim(),
        allow_self_apply: allowSelfApply,
        require_approval: requireApproval,
        permissions: permissions.split(',').map((p) => p.trim()).filter(Boolean),
      })
      setOpen(false)
      setName('')
      setSlug('')
      setDescription('')
      setPermissions('')
      onSuccess()
    } catch (err: any) {
      setError(err.message || '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
      >
        + 创建 Scope 身份类型
      </button>
      {open && (
        <Modal open onClose={() => setOpen(false)} title="创建 Scope 身份类型">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <ErrorAlert message={error} />}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">名称</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">描述</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">权限（逗号分隔）</label>
              <input
                type="text"
                value={permissions}
                onChange={(e) => setPermissions(e.target.value)}
                placeholder="如: review:execute, doc:comment"
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="space-y-2">
              <label className="flex items-center gap-3">
                <input type="checkbox" checked={allowSelfApply} onChange={(e) => setAllowSelfApply(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-blue-600" />
                <span className="text-sm text-slate-700">允许用户自主申请</span>
              </label>
              {allowSelfApply && (
                <label className="flex items-center gap-3 ml-7">
                  <input type="checkbox" checked={requireApproval} onChange={(e) => setRequireApproval(e.target.checked)} className="w-4 h-4 rounded border-slate-300 text-blue-600" />
                  <span className="text-sm text-slate-700">需要管理员审批</span>
                </label>
              )}
            </div>
            <ModalActions>
              <button type="button" onClick={() => setOpen(false)} className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">取消</button>
              <button type="submit" disabled={submitting || !name.trim() || !slug.trim()} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
                {submitting ? '创建中...' : '创建'}
              </button>
            </ModalActions>
          </form>
        </Modal>
      )}
    </>
  )
}

function PermissionsModal({
  scopeId,
  scopeType,
  onClose,
  onSuccess,
}: {
  scopeId: string
  scopeType: ScopeIdentityType
  onClose: () => void
  onSuccess: () => void
}) {
  const [permissions, setPermissions] = useState(scopeType.effective_permissions.join(', '))
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError(null)
      const permList = permissions.split(',').map((p) => p.trim()).filter(Boolean)
      await adminScopesApi.customizePermissions(scopeId, scopeType.id, permList)
      onSuccess()
    } catch (err: any) {
      setError(err.message || '保存失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`定制权限 - ${scopeType.identity_type.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}

        {scopeType.source !== 'local' && (
          <div className="p-3 bg-slate-50 rounded-lg">
            <div className="text-xs text-slate-500 mb-1">上级默认权限（参考）</div>
            <div className="text-xs font-mono text-slate-600">
              {scopeType.identity_type.default_permissions.join(', ') || '无'}
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            有效权限（逗号分隔）
          </label>
          <textarea
            value={permissions}
            onChange={(e) => setPermissions(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <ModalActions>
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">取消</button>
          <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {submitting ? '保存中...' : '保存'}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}

// ─── Members Tab ────────────────────────────────────────────────────

function MembersTab({ scopeId }: { scopeId: string }) {
  const [members, setMembers] = useState<ScopeMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState('')

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const data = await adminScopesApi.listMembers(scopeId)
        setMembers(data)
      } catch (err: any) {
        setError(err.message || '加载失败')
      } finally {
        setLoading(false)
      }
    })()
  }, [scopeId])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert message={error} />

  const filtered = filter
    ? members.filter(
        (m) =>
          m.email.toLowerCase().includes(filter.toLowerCase()) ||
          m.display_name.toLowerCase().includes(filter.toLowerCase()),
      )
    : members

  const statusLabels: Record<string, { text: string; classes: string }> = {
    active: { text: '活跃', classes: 'bg-green-50 text-green-700' },
    pending: { text: '待审批', classes: 'bg-amber-50 text-amber-700' },
    rejected: { text: '已拒绝', classes: 'bg-red-50 text-red-700' },
    suspended: { text: '已暂停', classes: 'bg-slate-100 text-slate-600' },
  }

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="搜索成员..."
        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {filtered.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-400">暂无成员</div>
      ) : (
        <Card padding="none">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-4 py-3 text-slate-500 font-medium">用户</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">身份类型</th>
                <th className="text-left px-4 py-3 text-slate-500 font-medium">状态</th>
                <th className="text-right px-4 py-3 text-slate-500 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => {
                const status = statusLabels[member.status] ?? statusLabels.active
                return (
                  <tr key={member.account_id} className="border-b border-slate-100 last:border-0">
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-900">{member.display_name || member.email}</div>
                      <div className="text-xs text-slate-400">{member.email}</div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">{member.identity_type_name}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${status.classes}`}>
                        {status.text}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={async () => {
                          if (!confirm(`确定移除 ${member.display_name || member.email}？`)) return
                          await adminScopesApi.removeMember(scopeId, member.account_id)
                          setMembers((prev) => prev.filter((m) => m.account_id !== member.account_id))
                        }}
                        className="text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                      >
                        移除
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}

// ─── Invites Tab ────────────────────────────────────────────────────

function InvitesTab({ scopeId }: { scopeId: string }) {
  const [invites, setInvites] = useState<Invite[]>([])
  const [types, setTypes] = useState<ScopeIdentityType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const fetch = async () => {
    try {
      setLoading(true)
      const [inviteData, typeData] = await Promise.all([
        adminInvitesApi.list(scopeId),
        adminScopesApi.listIdentityTypes(scopeId),
      ])
      setInvites(inviteData)
      setTypes(typeData)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetch() }, [scopeId])

  if (loading) return <LoadingSpinner />
  if (error) return <ErrorAlert message={error} />

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          + 生成邀请
        </button>
      </div>

      {invites.length === 0 ? (
        <div className="text-center py-8 text-sm text-slate-400">暂无邀请链接</div>
      ) : (
        <div className="space-y-3">
          {invites.map((invite) => {
            const isExpired = new Date(invite.expires_at) < new Date()
            const isUsedUp = invite.max_uses !== null && invite.used_count >= invite.max_uses
            const url = `${window.location.origin}/register?invite=${invite.token}`

            return (
              <Card key={invite.id} padding="sm">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-medium text-slate-900">
                        {invite.identity_type.name}
                      </span>
                      {isExpired && <span className="text-xs text-red-600">已过期</span>}
                      {isUsedUp && <span className="text-xs text-amber-600">已用完</span>}
                    </div>
                    <div className="text-xs text-slate-500 space-x-3">
                      <span>
                        已使用 {invite.used_count}/{invite.max_uses ?? '∞'}
                      </span>
                      <span>
                        过期: {new Date(invite.expires_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="mt-1 text-xs font-mono text-slate-400 truncate" title={url}>
                      {url}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-3">
                    <button
                      onClick={() => navigator.clipboard.writeText(url)}
                      className="text-xs text-blue-600 hover:text-blue-700 px-2 py-1 rounded hover:bg-blue-50 transition-colors"
                    >
                      复制
                    </button>
                    <button
                      onClick={async () => {
                        if (!confirm('确定撤销？')) return
                        await adminInvitesApi.revoke(invite.id)
                        fetch()
                      }}
                      className="text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
                    >
                      撤销
                    </button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {showCreate && (
        <CreateInviteModal
          scopeId={scopeId}
          types={types}
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false)
            fetch()
          }}
        />
      )}
    </div>
  )
}

function CreateInviteModal({
  scopeId,
  types,
  onClose,
  onSuccess,
}: {
  scopeId: string
  types: ScopeIdentityType[]
  onClose: () => void
  onSuccess: () => void
}) {
  const [typeId, setTypeId] = useState(types[0]?.identity_type.id ?? '')
  const [expiresDays, setExpiresDays] = useState(7)
  const [maxUses, setMaxUses] = useState<string>('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setSubmitting(true)
      setError(null)
      await adminInvitesApi.create(scopeId, {
        identity_type_id: typeId,
        expires_in_days: expiresDays,
        max_uses: maxUses ? parseInt(maxUses, 10) : null,
      })
      onSuccess()
    } catch (err: any) {
      setError(err.message || '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="生成邀请链接">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">身份类型</label>
          <select
            value={typeId}
            onChange={(e) => setTypeId(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {types.map((t) => (
              <option key={t.identity_type.id} value={t.identity_type.id}>
                {t.identity_type.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">有效期（天）</label>
          <select
            value={expiresDays}
            onChange={(e) => setExpiresDays(parseInt(e.target.value, 10))}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value={1}>1 天</option>
            <option value={3}>3 天</option>
            <option value={7}>7 天</option>
            <option value={14}>14 天</option>
            <option value={30}>30 天</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            使用次数限制
            <span className="text-slate-400 font-normal ml-1">（留空不限）</span>
          </label>
          <input
            type="number"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="不限"
            min={1}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <ModalActions>
          <button type="button" onClick={onClose} className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors">取消</button>
          <button type="submit" disabled={submitting || !typeId} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {submitting ? '生成中...' : '生成链接'}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}
