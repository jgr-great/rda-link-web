import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { adminScopesApi } from '@/api/admin'
import { EditScopeModal } from './EditScopeModal'
import type { Scope, ScopeType, ScopeChild } from '@/types/identity'

const scopeTypeLabels: Record<ScopeType, string> = { platform: '平台', organization: '组织', project: '项目' }

const scopeTypeBadgeClasses: Record<ScopeType, string> = {
  platform: 'bg-purple-50 text-purple-700 border-purple-200',
  organization: 'bg-blue-50 text-blue-700 border-blue-200',
  project: 'bg-green-50 text-green-700 border-green-200',
}

interface OverviewTabProps {
  scope: Scope
  onUpdated: () => void
  onDeleted: () => void
  basePath?: string
  onCreateChild?: () => void
}

export function OverviewTab({ scope, onUpdated, onDeleted, basePath = '/admin/scopes', onCreateChild }: OverviewTabProps) {
  const [showEdit, setShowEdit] = useState(false)

  const handleDelete = async () => {
    const warning = scope.children?.length
      ? `该 Scope 下还有子项目，确定删除 "${scope.name}"？此操作不可恢复。`
      : `确定删除 Scope "${scope.name}"？此操作不可恢复。`
    if (!confirm(warning)) return

    try {
      await adminScopesApi.remove(scope.id)
      onDeleted()
    } catch {
      alert('删除失败')
    }
  }

  return (
    <>
      <Card>
        <div className="flex items-start justify-between mb-4">
          <div className="grid grid-cols-2 gap-4 flex-1">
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

          {scope.type !== 'platform' && (
            <div className="flex items-center gap-2 shrink-0 ml-4">
              <button
                onClick={() => setShowEdit(true)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              >
                编辑
              </button>
              <button
                onClick={handleDelete}
                className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                删除
              </button>
            </div>
          )}
        </div>
      </Card>

      {/* Children section */}
      {scope.type !== 'project' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-700">
              {scope.type === 'platform' ? '组织' : '子项目'}
              {scope.children && scope.children.length > 0 && (
                <span className="ml-1.5 text-slate-400 font-normal">({scope.children.length})</span>
              )}
            </h3>
            {onCreateChild && (
              <button
                onClick={onCreateChild}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium px-2 py-1 rounded hover:bg-blue-50 transition-colors"
              >
                + 创建{scope.type === 'platform' ? '组织' : '项目'}
              </button>
            )}
          </div>

          {(!scope.children || scope.children.length === 0) ? (
            <div className="border border-dashed border-slate-200 rounded-xl p-8 text-center">
              <div className="text-slate-400 mb-1">
                <svg className="w-8 h-8 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
                </svg>
              </div>
              <p className="text-sm text-slate-500">
                暂无{scope.type === 'platform' ? '组织' : '子项目'}
              </p>
              {onCreateChild && (
                <button
                  onClick={onCreateChild}
                  className="mt-2 text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  创建第一个{scope.type === 'platform' ? '组织' : '项目'}
                </button>
              )}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {scope.children.map((child) => (
                <ChildScopeCard
                  key={child.id}
                  child={child}
                  basePath={basePath}
                  onUpdated={onUpdated}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {showEdit && (
        <EditScopeModal
          scope={scope}
          onClose={() => setShowEdit(false)}
          onSuccess={() => {
            setShowEdit(false)
            onUpdated()
          }}
        />
      )}
    </>
  )
}

function ChildScopeCard({
  child,
  basePath,
  onUpdated,
}: {
  child: ScopeChild
  basePath: string
  onUpdated: () => void
}) {
  const [showEdit, setShowEdit] = useState(false)

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm(`确定删除 "${child.name}"？此操作不可恢复。`)) return
    try {
      await adminScopesApi.remove(child.id)
      onUpdated()
    } catch {
      alert('删除失败')
    }
  }

  return (
    <>
      <Link
        to={`${basePath}/${child.id}`}
        className="group block rounded-xl border border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm transition-all"
      >
        <div className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`text-xs font-medium px-2 py-0.5 rounded border shrink-0 ${scopeTypeBadgeClasses[child.type]}`}>
                {scopeTypeLabels[child.type]}
              </span>
              <span className="text-xs font-mono text-slate-400 truncate">{child.slug}</span>
            </div>

            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0 ml-2">
              <button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  setShowEdit(true)
                }}
                className="p-1 text-slate-400 hover:text-blue-600 rounded hover:bg-blue-50 transition-colors"
                title="编辑"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
              <button
                onClick={handleDelete}
                className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors"
                title="删除"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>

          <h4 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
            {child.name}
          </h4>

          {child.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{child.description}</p>
          )}

          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{child.members_count ?? 0} 成员</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span>{child.roles_count ?? 0} 角色</span>
            </div>
            <span className="ml-auto text-xs text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
              详情 →
            </span>
          </div>
        </div>
      </Link>

      {showEdit && (
        <EditScopeModal
          scope={child}
          onClose={() => setShowEdit(false)}
          onSuccess={() => {
            setShowEdit(false)
            onUpdated()
          }}
        />
      )}
    </>
  )
}
