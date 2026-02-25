import type { ReactElement } from 'react'
import type { UserRole } from '@/types'
import {
  HomeIcon,
  IdentificationIcon,
  ServerIcon,
  NetworkIcon,
  AssetIcon,
  EndorsementIcon,
  ScopeIcon,
  AdminIcon,
  SettingsIcon,
} from './nav-icons'

export interface NavItem {
  name: string
  href: string
  icon: (props: { className?: string }) => ReactElement
  roles?: UserRole[]
  auth?: boolean
  children?: Array<{ name: string; href: string; roles?: UserRole[] }>
}

export const navigation: NavItem[] = [
  { name: '首页', href: '/', icon: HomeIcon },
  { name: 'DID 管理', href: '/did', icon: IdentificationIcon },
  {
    name: '节点管理',
    href: '/nodes',
    icon: ServerIcon,
    roles: ['admin', 'institution'],
    children: [
      { name: '机构节点', href: '/nodes', roles: ['admin'] },
      { name: '入网申请', href: '/nodes/applications', roles: ['admin'] },
      { name: '提交申请', href: '/nodes/apply', roles: ['institution'] },
    ],
  },
  {
    name: '联盟管理',
    href: '/federation',
    icon: NetworkIcon,
    roles: ['admin'],
    children: [{ name: '治理投票', href: '/federation/votes' }],
  },
  { name: '资产市场', href: '/assets', icon: AssetIcon },
  {
    name: '背书管理',
    href: '/endorsements',
    icon: EndorsementIcon,
    roles: ['institution', 'expert', 'admin'],
  },
  { name: '组织管理', href: '/scopes', icon: ScopeIcon, auth: true },
  {
    name: '管理后台',
    href: '/admin',
    icon: AdminIcon,
    auth: true,
    roles: ['admin'],
    children: [
      { name: '身份类型', href: '/admin/identity-types' },
      { name: 'Scope 管理', href: '/admin/scopes' },
      { name: '申请审批', href: '/admin/applications' },
    ],
  },
  { name: '设置', href: '/settings', icon: SettingsIcon, auth: true },
]

export const didTools = [
  { name: '解析 DID', href: '/did/resolve' },
  { name: '密钥生成', href: '/did/tools/keygen' },
]
