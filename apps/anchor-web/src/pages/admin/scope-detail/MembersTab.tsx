import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminScopesApi } from '@/api/admin'
import type { ScopeMember } from '@/types/identity'

export function MembersTab({ scopeId }: { scopeId: string }) {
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
                <th className="text-left px-4 py-3 text-slate-500 font-medium">角色</th>
                <th className="text-right px-4 py-3 text-slate-500 font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((member) => (
                <tr key={member.account_id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{member.display_name || member.email}</div>
                    <div className="text-xs text-slate-400">{member.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    {member.roles.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {member.roles.map((r) => (
                          <span key={r} className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">
                            {r}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-400">无角色</span>
                    )}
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
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  )
}
