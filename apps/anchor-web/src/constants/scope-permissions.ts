/**
 * Scope 权限预设（组织 vs 项目）
 */

// 组织 scope 权限集
export const ORG_PERMISSION_PRESETS: Record<string, string[]> = {
  scope_admin: [
    'scope:edit',
    'scope:delete',
    'member:manage',
    'role:manage',
    'invite:manage',
    'project:create',
  ],
  scope_editor: ['scope:edit', 'member:view', 'project:create', 'project:edit'],
  scope_viewer: ['scope:view', 'member:view', 'project:view'],
}

// 项目 scope 权限集（含资产相关）
export const PROJECT_PERMISSION_PRESETS: Record<string, string[]> = {
  project_admin: [
    ...ORG_PERMISSION_PRESETS.scope_admin,
    'asset:manage',
    'asset:publish',
  ],
  project_editor: ['asset:view', 'asset:edit', 'asset:register', 'member:view'],
  project_viewer: ['asset:view', 'member:view'],
}

// 所有可用的预设权限（带说明，用于勾选展示）
export interface PermissionOption {
  key: string
  description: string
}

export const ORG_PERMISSION_OPTIONS: PermissionOption[] = [
  { key: 'scope:view', description: '查看 Scope 信息' },
  { key: 'scope:edit', description: '编辑 Scope 信息' },
  { key: 'scope:delete', description: '删除 Scope' },
  { key: 'member:view', description: '查看成员' },
  { key: 'member:manage', description: '管理成员' },
  { key: 'role:manage', description: '管理角色与权限' },
  { key: 'invite:manage', description: '管理邀请链接' },
  { key: 'project:create', description: '创建项目' },
  { key: 'project:edit', description: '编辑项目' },
  { key: 'project:view', description: '查看项目' },
]

export const PROJECT_PERMISSION_OPTIONS: PermissionOption[] = [
  ...ORG_PERMISSION_OPTIONS,
  { key: 'asset:view', description: '查看资产' },
  { key: 'asset:edit', description: '编辑资产' },
  { key: 'asset:register', description: '注册资产' },
  { key: 'asset:manage', description: '管理资产' },
  { key: 'asset:publish', description: '发布资产' },
]
