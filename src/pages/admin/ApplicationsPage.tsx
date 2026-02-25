import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminApplicationsApi } from '@/api/admin'
import type { Application, ApplicationStatus } from '@/types/identity'

const statusTabs: { id: ApplicationStatus | 'all'; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'pending', label: '待审批' },
  { id: 'approved', label: '已通过' },
  { id: 'rejected', label: '已拒绝' },
]

const statusBadge: Record<ApplicationStatus, { text: string; classes: string }> = {
  pending: { text: '待审批', classes: 'bg-amber-50 text-amber-700' },
  approved: { text: '已通过', classes: 'bg-green-50 text-green-700' },
  rejected: { text: '已拒绝', classes: 'bg-red-50 text-red-700' },
}

export function AdminApplicationsPage() {
  const [apps, setApps] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tab, setTab] = useState<ApplicationStatus | 'all'>('pending')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchApps = async () => {
    try {
      setLoading(true)
      setError(null)
      const params = tab === 'all' ? undefined : { status: tab }
      const data = await adminApplicationsApi.list(params)
      setApps(data)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchApps() }, [tab])

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      setActionLoading(id)
      if (action === 'approve') {
        await adminApplicationsApi.approve(id)
      } else {
        await adminApplicationsApi.reject(id)
      }
      await fetchApps()
    } catch (err: any) {
      setError(err.message || '操作失败')
    } finally {
      setActionLoading(null)
    }
  }

  const pendingCount = apps.filter((a) => a.status === 'pending').length

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">身份申请审批</h2>
        <p className="text-sm text-slate-500 mt-1">审核用户的身份申请</p>
      </div>

      {error && <ErrorAlert message={error} />}

      {/* Status tabs */}
      <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit">
        {statusTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              tab === t.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.label}
            {t.id === 'pending' && pendingCount > 0 && (
              <span className="ml-1.5 text-xs bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : apps.length === 0 ? (
        <div className="text-center py-12 text-slate-400">暂无申请</div>
      ) : (
        <div className="space-y-3">
          {apps.map((app) => {
            const badge = statusBadge[app.status]
            return (
              <Card key={app.id} padding="md">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-medium text-slate-900 mb-1">
                      {app.account_email}
                    </div>
                    <div className="text-sm text-slate-500">
                      申请: <span className="text-slate-700 font-medium">{app.identity_type.name}</span>
                      <span className="mx-2 text-slate-300">@</span>
                      <span className="text-slate-700">{app.scope.name}</span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {new Date(app.created_at).toLocaleString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 ml-4">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${badge.classes}`}>
                      {badge.text}
                    </span>
                    {app.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleAction(app.id, 'approve')}
                          disabled={actionLoading === app.id}
                          className="px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                        >
                          通过
                        </button>
                        <button
                          onClick={() => handleAction(app.id, 'reject')}
                          disabled={actionLoading === app.id}
                          className="px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 disabled:opacity-50 transition-colors"
                        >
                          拒绝
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
