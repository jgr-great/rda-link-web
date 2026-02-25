import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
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

export function ScopeCard({ scope, my_roles, detailPath }: MyScopeInfo & { detailPath: string }) {
  return (
    <Link to={detailPath} className="block group">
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
  )
}
