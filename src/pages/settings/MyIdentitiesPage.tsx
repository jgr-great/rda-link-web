import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { identityApi } from '@/api/identity'
import { useIdentityStore } from '@/stores/identity'
import type { IdentityInstance, AvailableIdentityType } from '@/types/identity'

const statusConfig: Record<string, { text: string; classes: string }> = {
  active: { text: '活跃', classes: 'bg-green-50 text-green-700 border-green-200' },
  pending: { text: '待审批', classes: 'bg-amber-50 text-amber-700 border-amber-200' },
  rejected: { text: '已拒绝', classes: 'bg-red-50 text-red-700 border-red-200' },
  suspended: { text: '已暂停', classes: 'bg-slate-100 text-slate-600 border-slate-200' },
}

export function MyIdentitiesPage() {
  const [instances, setInstances] = useState<IdentityInstance[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showApply, setShowApply] = useState(false)
  const [switching, setSwitching] = useState<string | null>(null)

  const { setInstances: storeSetInstances, setActive, activeInstanceId } = useIdentityStore()

  const fetchInstances = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await identityApi.getMyInstances()
      setInstances(data)
      storeSetInstances(data)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchInstances() }, [])

  const handleSwitch = async (instance: IdentityInstance) => {
    if (instance.status !== 'active' || instance.id === activeInstanceId) return
    try {
      setSwitching(instance.id)
      const updated = await identityApi.switchActive(instance.id)
      setActive(updated)
      await fetchInstances()
    } catch (err: any) {
      setError(err.message || '切换失败')
    } finally {
      setSwitching(null)
    }
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">我的身份</h2>
          <p className="text-sm text-slate-500 mt-1">管理您的身份和权限上下文</p>
        </div>
        <button
          onClick={() => setShowApply(true)}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          申请新身份
        </button>
      </div>

      {error && <ErrorAlert message={error} />}

      {instances.length === 0 ? (
        <Card>
          <div className="text-center py-12 text-slate-500">
            <p className="text-lg mb-2">暂无身份</p>
            <p className="text-sm">点击上方按钮申请您的第一个身份</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {instances.map((instance) => {
            const status = statusConfig[instance.status] ?? statusConfig.active
            const isCurrent = instance.id === activeInstanceId
            const canSwitch = instance.status === 'active' && !isCurrent

            return (
              <Card key={instance.id} padding="md" className={isCurrent ? 'ring-2 ring-blue-200' : ''}>
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base font-semibold text-slate-900">
                        {instance.identity_type.name}
                      </span>
                      <span className="text-sm text-slate-400">@</span>
                      <span className="text-sm text-slate-600">{instance.scope.name}</span>
                      {instance.identity_type.is_default && (
                        <span className="text-xs text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-medium">
                          默认
                        </span>
                      )}
                      {isCurrent && (
                        <span className="text-xs text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full font-medium">
                          当前
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-2">
                      <span className={`px-2 py-0.5 rounded-full border font-medium ${status.classes}`}>
                        {status.text}
                      </span>
                      {instance.permissions.length > 0 && (
                        <span>
                          权限: <span className="text-slate-600 font-mono">{instance.permissions.join(', ')}</span>
                        </span>
                      )}
                      {instance.status === 'pending' && (
                        <span className="text-amber-600">权限将在审批通过后生效</span>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 ml-4">
                    {canSwitch && (
                      <button
                        onClick={() => handleSwitch(instance)}
                        disabled={switching === instance.id}
                        className="px-3 py-1.5 text-sm text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {switching === instance.id ? '切换中...' : '切换到此身份'}
                      </button>
                    )}
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {showApply && (
        <ApplyIdentityModal
          onClose={() => setShowApply(false)}
          onSuccess={() => {
            setShowApply(false)
            fetchInstances()
          }}
        />
      )}
    </div>
  )
}

// ─── Apply Identity Modal ───────────────────────────────────────────

function ApplyIdentityModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void
  onSuccess: () => void
}) {
  const [available, setAvailable] = useState<AvailableIdentityType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [applying, setApplying] = useState<string | null>(null)
  const [selectedScope, setSelectedScope] = useState<string>('')

  useEffect(() => {
    ;(async () => {
      try {
        setLoading(true)
        const data = await identityApi.getAvailableTypes()
        setAvailable(data)
        if (data.length > 0) setSelectedScope(data[0].scope.id)
      } catch (err: any) {
        setError(err.message || '加载失败')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const currentScopeTypes = available.find((a) => a.scope.id === selectedScope)

  const handleApply = async (identityTypeId: string) => {
    try {
      setApplying(identityTypeId)
      setError(null)
      await identityApi.apply(selectedScope, identityTypeId)
      onSuccess()
    } catch (err: any) {
      setError(err.message || '申请失败')
    } finally {
      setApplying(null)
    }
  }

  return (
    <Modal open onClose={onClose} title="申请新身份" maxWidth="lg">
      {loading ? (
        <div className="py-8"><LoadingSpinner /></div>
      ) : (
        <div className="space-y-4">
          {error && <ErrorAlert message={error} />}

          {available.length === 0 ? (
            <div className="text-center py-8 text-sm text-slate-400">暂无可申请的身份类型</div>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  选择组织/项目
                </label>
                <select
                  value={selectedScope}
                  onChange={(e) => setSelectedScope(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {available.map((a) => (
                    <option key={a.scope.id} value={a.scope.id}>
                      {a.scope.name}
                      {a.scope.type === 'organization' ? ' (组织)' : a.scope.type === 'project' ? ' (项目)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="text-sm font-medium text-slate-700 mb-2">可申请的身份类型</div>
                {currentScopeTypes && currentScopeTypes.identity_types.length > 0 ? (
                  <div className="space-y-2">
                    {currentScopeTypes.identity_types.map((type) => (
                      <div
                        key={type.id}
                        className="flex items-center justify-between p-3 border border-slate-200 rounded-lg"
                      >
                        <div>
                          <div className="text-sm font-medium text-slate-900">{type.name}</div>
                          {type.description && (
                            <div className="text-xs text-slate-500 mt-0.5">{type.description}</div>
                          )}
                        </div>
                        <button
                          onClick={() => handleApply(type.id)}
                          disabled={applying === type.id}
                          className="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
                        >
                          {applying === type.id ? '申请中...' : '申请'}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-sm text-slate-400 py-4 text-center">该 Scope 暂无可申请的身份类型</div>
                )}
              </div>
            </>
          )}

          <div className="flex justify-end pt-2">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
