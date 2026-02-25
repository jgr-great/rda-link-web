import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { identityApi } from '@/api/identity'
import type { MyScopeInfo, ScopeType } from '@/types/identity'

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

export function MyScopesPage() {
  const [scopes, setScopes] = useState<MyScopeInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const data = await identityApi.getMyScopes()
        setScopes(data)
      } catch (err: any) {
        setError(err.message || '加载失败')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  if (loading) return <LoadingSpinner />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">我的组织</h2>
        <p className="text-sm text-slate-500 mt-1">您所加入的组织和项目，点击进入管理</p>
      </div>

      {error && <ErrorAlert message={error} />}

      {scopes.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <div className="text-4xl mb-4">🏢</div>
            <p className="text-sm text-slate-500">您尚未加入任何组织或项目</p>
            <p className="text-xs text-slate-400 mt-1">
              前往{' '}
              <Link to="/settings/identities" className="text-blue-600 hover:text-blue-700 underline">
                角色申请
              </Link>
              {' '}申请加入
            </p>
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {scopes.map(({ scope, my_roles }) => (
            <Link
              key={scope.id}
              to={`/scopes/${scope.id}`}
              className="block group"
            >
              <Card>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded border ${scopeTypeBadgeClasses[scope.type]}`}>
                        {scopeTypeLabels[scope.type]}
                      </span>
                      <span className="text-xs font-mono text-slate-400">{scope.slug}</span>
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
                      {scope.name}
                    </h3>
                    {scope.description && (
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{scope.description}</p>
                    )}
                  </div>
                  <span className="text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity text-sm ml-2 shrink-0">
                    管理 →
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100">
                  <div className="text-xs text-slate-500">
                    我的角色：
                    {my_roles.map((role) => (
                      <span
                        key={role}
                        className="inline-block bg-slate-100 text-slate-700 px-2 py-0.5 rounded ml-1 font-medium"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
