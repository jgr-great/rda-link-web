/**
 * 角色模板（组织 vs 项目）
 */

import type { ScopeType } from '@/types/identity'
import {
  ORG_PERMISSION_PRESETS,
  PROJECT_PERMISSION_PRESETS,
  ORG_PERMISSION_OPTIONS,
  PROJECT_PERMISSION_OPTIONS,
} from './scope-permissions'

export interface RoleTemplate {
  id: string
  name: string
  description: string
  permissions: string[]
  scopeType: ScopeType
}

// 组织 scope 角色模板
export const ORG_ROLE_TEMPLATES: RoleTemplate[] = [
  {
    id: 'scope_admin',
    name: '管理员',
    description: '拥有组织全部管理权限',
    permissions: ORG_PERMISSION_PRESETS.scope_admin,
    scopeType: 'organization',
  },
  {
    id: 'scope_editor',
    name: '编辑者',
    description: '可编辑内容、创建项目',
    permissions: ORG_PERMISSION_PRESETS.scope_editor,
    scopeType: 'organization',
  },
  {
    id: 'scope_viewer',
    name: '查看者',
    description: '仅查看，无编辑权限',
    permissions: ORG_PERMISSION_PRESETS.scope_viewer,
    scopeType: 'organization',
  },
]

// 项目 scope 角色模板
export const PROJECT_ROLE_TEMPLATES: RoleTemplate[] = [
  {
    id: 'project_admin',
    name: '项目管理员',
    description: '拥有项目全部管理权限，含资产发布',
    permissions: PROJECT_PERMISSION_PRESETS.project_admin,
    scopeType: 'project',
  },
  {
    id: 'project_editor',
    name: '资产编辑',
    description: '可查看、编辑、注册资产',
    permissions: PROJECT_PERMISSION_PRESETS.project_editor,
    scopeType: 'project',
  },
  {
    id: 'project_viewer',
    name: '资产查看',
    description: '仅查看资产',
    permissions: PROJECT_PERMISSION_PRESETS.project_viewer,
    scopeType: 'project',
  },
]

export function getRoleTemplates(scopeType: ScopeType): RoleTemplate[] {
  return scopeType === 'organization' ? ORG_ROLE_TEMPLATES : PROJECT_ROLE_TEMPLATES
}

export function getPermissionOptions(scopeType: ScopeType) {
  return scopeType === 'project' ? PROJECT_PERMISSION_OPTIONS : ORG_PERMISSION_OPTIONS
}
