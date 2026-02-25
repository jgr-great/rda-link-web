/**
 * 前置条件守卫组件
 * 
 * 检查用户是否满足操作前置条件，否则显示引导信息
 */

import { Link } from 'react-router-dom'
import { useConnection } from 'wagmi'
import { useAuthStore } from '@/stores/auth'

// ============================================================================
// 类型定义
// ============================================================================

interface PrerequisiteResult {
  passed: boolean
  level: 'login' | 'wallet' | 'did' | 'passed'
}

// ============================================================================
// Hook: 检查前置条件
// ============================================================================

export function usePrerequisiteCheck(): PrerequisiteResult {
  const { isLoggedIn, hasDID } = useAuthStore()
  const { isConnected } = useConnection()

  if (!isLoggedIn) {
    return { passed: false, level: 'login' }
  }
  if (!isConnected) {
    return { passed: false, level: 'wallet' }
  }
  if (!hasDID) {
    return { passed: false, level: 'did' }
  }
  return { passed: true, level: 'passed' }
}

// ============================================================================
// 前置条件卡片
// ============================================================================

interface PrerequisiteCardProps {
  icon: string
  title: string
  description: string
  action: {
    href: string
    text: string
  }
}

export function PrerequisiteCard({ icon, title, description, action }: PrerequisiteCardProps) {
  return (
    <div className="max-w-md mx-auto text-center py-16">
      <div className="text-5xl mb-4">{icon}</div>
      <h1 className="text-xl font-bold text-slate-900 mb-2">{title}</h1>
      <p className="text-slate-500 mb-6">{description}</p>
      <Link
        to={action.href}
        className="inline-block px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        {action.text}
      </Link>
    </div>
  )
}

// ============================================================================
// 前置条件守卫
// ============================================================================

interface PrerequisiteGuardProps {
  children: React.ReactNode
  requireDID?: boolean
}

export function PrerequisiteGuard({ children, requireDID = true }: PrerequisiteGuardProps) {
  const { isLoggedIn, hasDID } = useAuthStore()
  const { isConnected } = useConnection()

  if (!isLoggedIn) {
    return (
      <PrerequisiteCard
        icon="🔐"
        title="请先登录"
        description="此操作需要先登录账户"
        action={{ href: '/login', text: '前往登录' }}
      />
    )
  }

  if (!isConnected) {
    return (
      <PrerequisiteCard
        icon="👛"
        title="请先连接钱包"
        description="此操作需要先连接钱包"
        action={{ href: '/connect-wallet', text: '连接钱包' }}
      />
    )
  }

  if (requireDID && !hasDID) {
    return (
      <PrerequisiteCard
        icon="🆔"
        title="请先创建 DID"
        description="此操作需要先创建 DID"
        action={{ href: '/did/create', text: '创建 DID' }}
      />
    )
  }

  return <>{children}</>
}
