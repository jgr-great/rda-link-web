/**
 * DID 能力相关常量
 */

import type { DIDCapability, KYCLevel } from '@/types'

// ============================================================================
// 基础能力
// ============================================================================

/**
 * 创建 DID 时的初始能力（普通用户无高级能力）
 */
export const INITIAL_CAPABILITIES: DIDCapability[] = []

/**
 * 可通过 KYC/KYB 认证解锁的能力
 */
export const UPGRADEABLE_CAPABILITIES: DIDCapability[] = [
  'TICKET_ISSUE',
  'TICKET_VERIFY',
  'AUDIT_ATTEST',
  'ASSET_HOST',
  'PAYMENT_RECEIVE',
]

// ============================================================================
// KYC 等级配置
// ============================================================================

export interface KYCLevelConfig {
  value: KYCLevel
  label: string
  description: string
  capabilities: DIDCapability[]
}

export const KYC_LEVELS: KYCLevelConfig[] = [
  {
    value: 'BASIC',
    label: 'Basic',
    description: '手机号验证，基础认证',
    capabilities: [],
  },
  {
    value: 'STANDARD',
    label: 'Standard',
    description: '身份证 + 人脸识别，标准认证',
    capabilities: ['TICKET_VERIFY'],
  },
  {
    value: 'ACCREDITED',
    label: 'Accredited',
    description: '收入/资产证明，高级认证',
    capabilities: ['TICKET_VERIFY', 'PAYMENT_RECEIVE'],
  },
]

// ============================================================================
// 专家类型配置
// ============================================================================

export interface ExpertTypeConfig {
  value: string
  label: string
  description: string
  icon: string
}

export const EXPERT_TYPES: ExpertTypeConfig[] = [
  {
    value: 'LEGAL',
    label: '法律专家',
    description: '律师事务所合伙人/执业律师',
    icon: '⚖️',
  },
  {
    value: 'FINANCIAL',
    label: '财务专家',
    description: '注册会计师/审计师',
    icon: '📊',
  },
  {
    value: 'TECHNICAL',
    label: '技术专家',
    description: '行业认证的技术专家',
    icon: '🔧',
  },
  {
    value: 'VALUATION',
    label: '估值专家',
    description: '资产评估师',
    icon: '💎',
  },
]

// ============================================================================
// 工具函数
// ============================================================================

/**
 * 获取 KYC 等级配置
 */
export function getKYCLevelConfig(level: KYCLevel): KYCLevelConfig | undefined {
  return KYC_LEVELS.find((l) => l.value === level)
}

/**
 * 获取专家类型配置
 */
export function getExpertTypeConfig(type: string): ExpertTypeConfig | undefined {
  return EXPERT_TYPES.find((t) => t.value === type)
}
