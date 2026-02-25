import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminRolesApi, adminInvitesApi } from '@/api/admin'
import type { Role, Invite } from '@/types/identity'

export function InvitesTab({ scopeId }: { scopeId: string }) {
  const [invites, setInvites] = useState<Invite[]>([])
  const [roles, setRoles] = useState<Role[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [inviteData, roleData] = await Promise.all([
        adminInvitesApi.list(scopeId),
        adminRolesApi.list(scopeId),
      ])
      setInvites(inviteData)
      setRoles(roleData)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [scopeId])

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
          {invites.map((invite) => (
            <InviteCard
              key={invite.id}
              invite={invite}
              onRevoked={fetchData}
            />
          ))}
        </div>
      )}

      {showCreate && (
        <CreateInviteModal
          scopeId={scopeId}
          roles={roles}
          onClose={() => setShowCreate(false)}
          onSuccess={() => {
            setShowCreate(false)
            fetchData()
          }}
        />
      )}
    </div>
  )
}

// ─── Invite Card ────────────────────────────────────────────────────

function InviteCard({ invite, onRevoked }: { invite: Invite; onRevoked: () => void }) {
  const isExpired = new Date(invite.expires_at) < new Date()
  const isUsedUp = invite.max_uses !== null && invite.used_count >= invite.max_uses
  const url = `${window.location.origin}/register?invite=${invite.token}`

  return (
    <Card padding="sm">
      <div className="flex items-center justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium text-slate-900">{invite.role.name}</span>
            {isExpired && <span className="text-xs text-red-600">已过期</span>}
            {isUsedUp && <span className="text-xs text-amber-600">已用完</span>}
          </div>
          <div className="text-xs text-slate-500 space-x-3">
            <span>已使用 {invite.used_count}/{invite.max_uses ?? '∞'}</span>
            <span>过期: {new Date(invite.expires_at).toLocaleDateString()}</span>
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
              onRevoked()
            }}
            className="text-xs text-red-600 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 transition-colors"
          >
            撤销
          </button>
        </div>
      </div>
    </Card>
  )
}

// ─── Create Invite Modal ────────────────────────────────────────────

function CreateInviteModal({
  scopeId,
  roles,
  onClose,
  onSuccess,
}: {
  scopeId: string
  roles: Role[]
  onClose: () => void
  onSuccess: () => void
}) {
  const [roleId, setRoleId] = useState(roles[0]?.id ?? '')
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
        role_id: roleId,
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
          <label className="block text-sm font-medium text-slate-700 mb-1">角色</label>
          <select
            value={roleId}
            onChange={(e) => setRoleId(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {roles.map((r) => (
              <option key={r.id} value={r.id}>{r.name}</option>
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
          <button type="submit" disabled={submitting || !roleId} className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors">
            {submitting ? '生成中...' : '生成链接'}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}
