/**
 * DID 创建页面
 */

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useConnection, useSignMessage } from 'wagmi'
import { useAuthStore } from '@/stores/auth'
import { didApi } from '@/api'
import { buildSigningMessage, previewDIDIdentifier } from '@/lib/signing'
import { parseSigningError } from '@/lib/errors'
import { PrerequisiteGuard, CapabilityBadge, AlreadyHasDID } from '@/components/did'
import {
  ErrorAlert,
  LoadingSpinner,
  InfoCard,
  ConfirmRow,
  StepIndicator,
  Card,
  WarningAlert,
} from '@/components/ui'
import { INITIAL_CAPABILITIES } from '@/constants'

// ============================================================================
// 类型定义
// ============================================================================

type CreationStep = 'intro' | 'confirm' | 'signing' | 'success'

interface CreationState {
  step: CreationStep
  loading: boolean
  error: string
  createdDID: string | null
}

const CREATION_STEPS = [
  { key: 'intro', label: '了解' },
  { key: 'confirm', label: '确认' },
  { key: 'signing', label: '签名' },
  { key: 'success', label: '完成' },
]

// ============================================================================
// 主组件
// ============================================================================

export function DIDCreatePage() {
  return (
    <PrerequisiteGuard requireDID={false}>
      <DIDCreateContent />
    </PrerequisiteGuard>
  )
}

// ============================================================================
// 内容组件
// ============================================================================

function DIDCreateContent() {
  const { hasDID, did, setDID } = useAuthStore()
  const { address } = useConnection()
  const signMessage = useSignMessage()

  const [state, setState] = useState<CreationState>({
    step: 'intro',
    loading: false,
    error: '',
    createdDID: null,
  })

  // 计算 DID 预览
  const didPreview = address
    ? `did:natp:user:${previewDIDIdentifier(address)}`
    : null

  // 已有 DID
  if (hasDID && did) {
    return <AlreadyHasDID did={did} />
  }

  // 未连接钱包（理论上不会到达这里）
  if (!address) {
    return null
  }

  // ============================================================================
  // 事件处理
  // ============================================================================

  const handleStartCreation = () => {
    setState((s) => ({ ...s, step: 'confirm', error: '' }))
  }

  const handleConfirmAndSign = async () => {
    setState((s) => ({ ...s, step: 'signing', loading: true, error: '' }))

    try {
      const { message, timestamp } = buildSigningMessage({
        action: 'DID_CREATE',
        walletAddress: address,
        extra: {
          'Preview DID': didPreview!,
          'Initial Role': 'INVESTOR',
        },
      })

      const signature = await signMessage.mutateAsync({ message })

      const result = await didApi.register({
        namespace: 'user',
        publicKeyJwk: {},
        signature,
        signedAt: timestamp,
        natp: {
          role: 'INVESTOR',
          capabilities: INITIAL_CAPABILITIES,
        },
      })

      setDID(result.did, result.document)
      setState((s) => ({
        ...s,
        step: 'success',
        loading: false,
        createdDID: result.did,
      }))
    } catch (err) {
      setState((s) => ({
        ...s,
        step: 'confirm',
        loading: false,
        error: parseSigningError(err),
      }))
    }
  }

  const handleBack = () => {
    setState((s) => ({ ...s, step: 'intro', error: '' }))
  }

  // ============================================================================
  // 渲染
  // ============================================================================

  return (
    <div className="max-w-2xl mx-auto">
      <StepIndicator steps={CREATION_STEPS} currentStep={state.step} className="mb-8" />

      <Card padding="lg">
        {state.error && <ErrorAlert message={state.error} className="mb-6" />}

        {state.step === 'intro' && (
          <IntroStep
            address={address}
            didPreview={didPreview!}
            onNext={handleStartCreation}
          />
        )}

        {(state.step === 'confirm' || state.step === 'signing') && (
          <ConfirmStep
            address={address}
            didPreview={didPreview!}
            loading={state.loading}
            onConfirm={handleConfirmAndSign}
            onBack={handleBack}
          />
        )}

        {state.step === 'success' && <SuccessStep did={state.createdDID!} />}
      </Card>
    </div>
  )
}

// ============================================================================
// 步骤组件：介绍
// ============================================================================

interface IntroStepProps {
  address: string
  didPreview: string
  onNext: () => void
}

function IntroStep({ address, didPreview, onNext }: IntroStepProps) {
  return (
    <div className="text-center">
      <div className="text-5xl mb-4">🆔</div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">创建您的 DID</h1>
      <p className="text-slate-500 mb-6">
        基于您连接的钱包地址创建去中心化身份
      </p>

      <InfoCard label="当前钱包" className="mb-4">
        <code className="text-slate-900 break-all">{address}</code>
      </InfoCard>

      <InfoCard label="将创建的 DID" variant="primary" className="mb-6">
        <code className="text-blue-700 break-all">{didPreview}</code>
      </InfoCard>

      <WalletDerivedModeInfo />

      <InitialCapabilitiesInfo />

      <button
        onClick={onNext}
        className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        开始创建
      </button>
    </div>
  )
}

// ============================================================================
// 步骤组件：确认
// ============================================================================

interface ConfirmStepProps {
  address: string
  didPreview: string
  loading: boolean
  onConfirm: () => void
  onBack: () => void
}

function ConfirmStep({
  address,
  didPreview,
  loading,
  onConfirm,
  onBack,
}: ConfirmStepProps) {
  return (
    <div>
      <div className="text-center mb-6">
        <div className="text-5xl mb-4">✍️</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">确认并签名</h2>
        <p className="text-slate-500">请使用钱包签名以证明您是该地址的所有者</p>
      </div>

      <div className="space-y-3 mb-6">
        <ConfirmRow label="DID" value={didPreview} mono />
        <ConfirmRow label="钱包地址" value={address} mono />
        <ConfirmRow label="初始角色" value="INVESTOR (投资人)" />
        <ConfirmRow label="初始能力" value="申请访问、查看资产" />
      </div>

      <WarningAlert title="签名说明" className="mb-6">
        点击确认后，钱包将弹出签名请求。此签名仅用于验证身份，不会发起任何链上交易或转账。
      </WarningAlert>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={loading}
          className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 disabled:opacity-50 transition-colors"
        >
          返回
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <LoadingSpinner size="sm" />
              等待签名...
            </span>
          ) : (
            '确认并签名'
          )}
        </button>
      </div>
    </div>
  )
}

// ============================================================================
// 步骤组件：成功
// ============================================================================

function SuccessStep({ did }: { did: string }) {
  return (
    <div className="text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">DID 创建成功！</h2>
      <p className="text-slate-500 mb-6">您的去中心化身份已成功注册</p>

      <div className="p-4 bg-green-50 border border-green-200 rounded-xl mb-6">
        <code className="text-sm break-all text-green-800">{did}</code>
      </div>

      <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left">
        <h3 className="font-medium text-slate-900 mb-2">当前能力</h3>
        <ul className="text-sm text-slate-600 space-y-1">
          <li>🎫 申请访问 (TICKET_REQUEST)</li>
          <li>👁️ 查看资产 (ASSET_VIEW)</li>
        </ul>
        <p className="text-sm text-slate-500 mt-3">
          如需投资资产或签发证明，请升级能力。
        </p>
      </div>

      <div className="flex gap-3 justify-center">
        <Link
          to={`/did/${encodeURIComponent(did)}`}
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          查看详情
        </Link>
        <Link
          to="/did/upgrade"
          className="px-6 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors"
        >
          升级能力
        </Link>
      </div>
    </div>
  )
}

// ============================================================================
// 辅助组件
// ============================================================================

function WalletDerivedModeInfo() {
  return (
    <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left">
      <h3 className="font-medium text-slate-900 mb-3">钱包派生模式</h3>
      <ul className="text-sm text-slate-600 space-y-2">
        <li className="flex gap-2">
          <span className="text-green-500">✓</span>
          <span>使用钱包签名验证身份，无需管理额外私钥</span>
        </li>
        <li className="flex gap-2">
          <span className="text-green-500">✓</span>
          <span>DID 与钱包地址绑定，钱包即身份</span>
        </li>
        <li className="flex gap-2">
          <span className="text-green-500">✓</span>
          <span>支持后续添加独立密钥（高级功能）</span>
        </li>
      </ul>
    </div>
  )
}

function InitialCapabilitiesInfo() {
  return (
    <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-left">
      <h3 className="font-medium text-green-800 mb-2">初始能力</h3>
      <div className="flex flex-wrap gap-2">
        <CapabilityBadge capability="TICKET_REQUEST" />
        <CapabilityBadge capability="ASSET_VIEW" />
      </div>
      <p className="text-sm text-green-700 mt-2">
        创建后可通过 KYC 认证解锁更多能力
      </p>
    </div>
  )
}
