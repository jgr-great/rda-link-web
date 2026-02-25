/**
 * 统一的 Badge 组件系统
 */

import type { ReactNode } from 'react'
import type { NodeStatus, NodeRole } from '../../types/node'
import type { DIDStatus, DIDNamespace } from '../../types'

// ============================================================================
// Base Badge
// ============================================================================

export type BadgeVariant =
    | 'success' | 'error' | 'warning' | 'info' | 'neutral'
    | 'purple' | 'blue' | 'green' | 'orange' | 'red' | 'gray'

export interface BadgeProps {
    children: ReactNode
    variant?: BadgeVariant
    dot?: boolean
    className?: string
}

const variantClasses: Record<BadgeVariant, string> = {
    success: 'bg-green-100 text-green-700',
    error: 'bg-red-100 text-red-700',
    warning: 'bg-amber-100 text-amber-700',
    info: 'bg-blue-100 text-blue-700',
    neutral: 'bg-slate-100 text-slate-700',
    purple: 'bg-purple-100 text-purple-700',
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-green-100 text-green-700',
    orange: 'bg-orange-100 text-orange-700',
    red: 'bg-red-100 text-red-700',
    gray: 'bg-gray-100 text-gray-700',
}

const dotColors: Record<BadgeVariant, string> = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-amber-500',
    info: 'bg-blue-500',
    neutral: 'bg-slate-500',
    purple: 'bg-purple-500',
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    orange: 'bg-orange-500',
    red: 'bg-red-500',
    gray: 'bg-gray-500',
}

export function Badge({ children, variant = 'neutral', dot, className = '' }: BadgeProps) {
    return (
        <span className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs font-medium rounded ${variantClasses[variant]} ${className}`}>
            {dot && <span className={`w-2 h-2 rounded-full ${dotColors[variant]}`} />}
            {children}
        </span>
    )
}

// ============================================================================
// Preset Badges
// ============================================================================

// DID 命名空间 Badge
const namespaceConfig: Record<DIDNamespace, { label: string; variant: BadgeVariant }> = {
    main: { label: 'main', variant: 'purple' },
    node: { label: 'node', variant: 'blue' },
    user: { label: 'user', variant: 'neutral' },
}

export function NamespaceBadge({ namespace }: { namespace: DIDNamespace }) {
    const config = namespaceConfig[namespace] || { label: namespace, variant: 'neutral' as BadgeVariant }
    return <Badge variant={config.variant}>{config.label}</Badge>
}

// DID/Node 角色 Badge
const roleLabels: Record<string, string> = {
    MAIN: '联盟节点',
    ISSUER: '发行机构',
    AUDITOR: '审计机构',
    CUSTODIAN: '托管机构',
    CREATOR: '创作者',
    INVESTOR: '投资人',
    EXPERT: '专家',
}

export function RoleBadge({ role }: { role: string }) {
    return <span className="text-sm text-slate-600">{roleLabels[role] || role}</span>
}

// 节点角色带颜色
const nodeRoleConfig: Record<NodeRole, { label: string; variant: BadgeVariant }> = {
    ISSUER: { label: '发行机构', variant: 'blue' },
    AUDITOR: { label: '审计机构', variant: 'purple' },
    CUSTODIAN: { label: '托管机构', variant: 'green' },
}

export function NodeRoleBadge({ role }: { role: NodeRole }) {
    const config = nodeRoleConfig[role] || { label: role, variant: 'neutral' as BadgeVariant }
    return <Badge variant={config.variant}>{config.label}</Badge>
}

// DID 状态 Badge
export function DIDStatusBadge({ status }: { status: DIDStatus | string }) {
    if (status === 'active') {
        return <Badge variant="success" dot>活跃</Badge>
    }
    if (status === 'deactivated') {
        return <Badge variant="error" dot>已停用</Badge>
    }
    return <Badge variant="neutral">{status}</Badge>
}

// 节点状态 Badge
const nodeStatusConfig: Record<NodeStatus, { label: string; variant: BadgeVariant }> = {
    PENDING: { label: '待审核', variant: 'warning' },
    APPROVED: { label: '已通过', variant: 'success' },
    CONFIGURING: { label: '配置中', variant: 'info' },
    OFFLINE: { label: '离线', variant: 'gray' },
    ONLINE: { label: '在线', variant: 'success' },
    SUSPENDED: { label: '已暂停', variant: 'orange' },
    DEACTIVATED: { label: '已退网', variant: 'error' },
    REJECTED: { label: '已拒绝', variant: 'error' },
}

export function NodeStatusBadge({ status }: { status: NodeStatus }) {
    const config = nodeStatusConfig[status] || { label: status, variant: 'neutral' as BadgeVariant }
    return <Badge variant={config.variant} dot>{config.label}</Badge>
}
