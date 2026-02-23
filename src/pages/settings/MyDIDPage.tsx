import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '@/stores/auth'
import { didApi, identityApi } from '@/api'
import { formatDate } from '@/lib/format'
import { capabilityInfo } from '@/services/mock/data'
import {
  VerificationMethodList,
  ServiceEndpointList,
} from '@/components/did'
import { Card, ErrorAlert } from '@/components/ui'
import type { DIDDocument, DIDResolutionResult, DIDCapability } from '@/types'

const ALL_CAPABILITIES: DIDCapability[] = [
  'TICKET_ISSUE',
  'TICKET_VERIFY',
  'AUDIT_ATTEST',
  'ASSET_HOST',
  'PAYMENT_RECEIVE',
]

export function MyDIDPage() {
  const { isLoggedIn, hasDID, did, clearDID } = useAuthStore()

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resolution, setResolution] = useState<DIDResolutionResult | null>(null)
  const [showRawDoc, setShowRawDoc] = useState(false)

  useEffect(() => {
    if (!isLoggedIn || !hasDID || !did) {
      setLoading(false)
      return
    }

    async function loadDID() {
      try {
        const result = await didApi.resolve(did!)
        setResolution(result)
      } catch (err: any) {
        setError(err.message || '加载 DID 信息失败')
      } finally {
        setLoading(false)
      }
    }

    loadDID()
  }, [isLoggedIn, hasDID, did])

  if (!isLoggedIn) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🔐</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">请先登录</h1>
        <p className="text-slate-500">登录后查看您的 DID</p>
      </div>
    )
  }

  if (!hasDID || !did) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">🆔</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">尚未创建 DID</h1>
        <p className="text-slate-500 mb-6">创建 DID 后可获得完整平台功能</p>
        <Link
          to="/did/create"
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
        >
          创建 DID
        </Link>
      </div>
    )
  }

  if (loading) {
    return <div className="text-center py-8 text-slate-500">加载中...</div>
  }

  const doc = resolution?.didDocument
  const meta = resolution?.didDocumentMetadata
  const isDeactivated = meta?.deactivated ?? false
  const natp = doc?.natp
  const currentCapabilities = natp?.capabilities ?? []

  const handleUnbindDID = async () => {
    if (!confirm('确定要解绑 DID 吗？解绑后需要重新绑定才能使用相关功能。')) return

    setError('')
    setSuccess('')

    try {
      await identityApi.unbindMyDID()
      clearDID()
      setSuccess('DID 已解绑')
    } catch (err: any) {
      setError(err.message || '解绑失败')
    }
  }

  const handleCopyDoc = () => {
    if (doc) {
      navigator.clipboard.writeText(JSON.stringify(doc, null, 2))
    }
  }

  const parseDIDParts = (didStr: string) => {
    const parts = didStr.split(':')
    return {
      namespace: parts[2] || '-',
      identifier: parts.slice(3).join(':') || '-',
    }
  }

  const { namespace, identifier } = parseDIDParts(did)

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">我的 DID</h1>
        <p className="text-slate-500 mt-1">查看您的去中心化身份信息</p>
      </div>

      {error && <ErrorAlert message={error} className="mb-4" />}
      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
          {success}
        </div>
      )}

      {/* 基本信息 */}
      <Card title="基本信息" className="mb-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 font-mono text-sm text-slate-900 break-all">{did}</div>
            <span
              className={`shrink-0 px-2 py-1 text-xs font-medium rounded-full ${
                isDeactivated
                  ? 'bg-red-100 text-red-700'
                  : 'bg-green-100 text-green-700'
              }`}
            >
              {isDeactivated ? '已停用' : '活跃'}
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <InfoField label="命名空间" value={namespace} />
            <InfoField label="标识符" value={identifier} />
            <InfoField label="角色" value={natp?.role ?? '-'} />
            <InfoField label="版本" value={meta?.versionId ?? '-'} />
          </div>

          {meta && (
            <div className="grid grid-cols-2 gap-4">
              <InfoField label="创建时间" value={formatDate(meta.created)} />
              <InfoField label="更新时间" value={formatDate(meta.updated)} />
            </div>
          )}
        </div>
      </Card>

      {/* 能力列表 */}
      <Card title="我的能力" className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {ALL_CAPABILITIES.map((cap) => {
            const info = capabilityInfo[cap]
            if (!info) return null
            const unlocked = currentCapabilities.includes(cap)

            return (
              <div
                key={cap}
                className={`p-4 rounded-lg border ${
                  unlocked
                    ? 'bg-green-50 border-green-200'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{info.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-medium ${
                          unlocked ? 'text-green-800' : 'text-slate-700'
                        }`}
                      >
                        {info.name}
                      </span>
                      {unlocked && <span className="text-green-500 text-sm">✓</span>}
                    </div>
                    <div className="text-sm text-slate-500 mt-0.5">
                      {info.description}
                    </div>
                    {!unlocked && (
                      <div className="text-xs text-slate-400 mt-1">
                        {info.requirement}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      {/* 验证方法 */}
      {doc?.verificationMethod && doc.verificationMethod.length > 0 && (
        <Card title="验证方法" className="mb-6">
          <VerificationMethodList
            methods={doc.verificationMethod}
            document={doc}
          />
        </Card>
      )}

      {/* 服务端点 */}
      {doc?.service && doc.service.length > 0 && (
        <Card title="服务端点" className="mb-6">
          <ServiceEndpointList services={doc.service} />
        </Card>
      )}

      {/* NATP 扩展 */}
      {natp && (
        <Card title="NATP 扩展信息" className="mb-6">
          <div className="grid grid-cols-2 gap-4">
            <InfoField label="角色" value={natp.role} />
            {natp.registeredAt && (
              <InfoField
                label="注册时间"
                value={new Date(natp.registeredAt).toLocaleString('zh-CN')}
              />
            )}
            {natp.kybStatus && (
              <InfoField label="KYB 状态" value={natp.kybStatus} />
            )}
            {natp.jurisdictions && natp.jurisdictions.length > 0 && (
              <InfoField label="管辖区域" value={natp.jurisdictions.join(', ')} />
            )}
            {natp.accounts && natp.accounts.length > 0 && (
              <div className="col-span-2">
                <div className="text-xs text-slate-500 mb-1">关联账户</div>
                <div className="space-y-1">
                  {natp.accounts.map((acc) => (
                    <div key={acc} className="font-mono text-xs text-slate-600 break-all">
                      {acc}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* 原始文档 */}
      {doc && (
        <div className="bg-white rounded-xl border border-slate-200 mb-6">
          <button
            onClick={() => setShowRawDoc(!showRawDoc)}
            className="w-full flex items-center justify-between p-4 text-left"
          >
            <span className="font-semibold text-slate-900">原始文档</span>
            <span className="text-slate-400">{showRawDoc ? '▼' : '▶'}</span>
          </button>
          {showRawDoc && (
            <div className="px-4 pb-4">
              <div className="flex justify-end mb-2">
                <button
                  onClick={handleCopyDoc}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  复制
                </button>
              </div>
              <pre className="p-4 bg-slate-50 rounded-lg text-xs overflow-auto max-h-96">
                {JSON.stringify(doc, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* 危险操作 */}
      <div className="border border-red-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-red-800 mb-2">危险操作</h3>
        <p className="text-sm text-red-600 mb-4">
          解绑 DID 后，您将无法使用与此 DID 相关的功能，直到重新绑定。
        </p>
        <button
          onClick={handleUnbindDID}
          className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
        >
          解绑 DID
        </button>
      </div>
    </div>
  )
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 bg-slate-50 rounded-lg overflow-hidden" title={value}>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-sm text-slate-900 font-medium truncate">{value}</div>
    </div>
  )
}
