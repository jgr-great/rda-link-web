import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { didApi } from '@/api'
import type { DIDHistoryItem } from '@/api/types'

export function DIDHistoryPage() {
  const { did } = useParams<{ did: string }>()
  const decodedDID = decodeURIComponent(did || '')
  
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [history, setHistory] = useState<DIDHistoryItem[]>([])
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null)

  useEffect(() => {
    async function loadHistory() {
      try {
        const items = await didApi.getHistory(decodedDID)
        setHistory(items)
      } catch (err: any) {
        setError(err.message || '加载失败')
      } finally {
        setLoading(false)
      }
    }
    
    if (decodedDID) {
      loadHistory()
    }
  }, [decodedDID])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-slate-500">加载中...</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">DID 历史</h1>
          <div className="font-mono text-sm text-slate-500 mt-1">{decodedDID}</div>
        </div>
        <Link
          to={`/did/${encodeURIComponent(decodedDID)}`}
          className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
        >
          返回详情
        </Link>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* Timeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        {history.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            暂无历史记录
          </div>
        ) : (
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-slate-200" />

            <div className="space-y-6">
              {history.map((item, index) => (
                <div key={item.versionId} className="relative pl-10">
                  {/* Timeline dot */}
                  <div
                    className={`absolute left-2 w-5 h-5 rounded-full border-2 ${
                      index === 0
                        ? 'bg-blue-500 border-blue-500'
                        : 'bg-white border-slate-300'
                    }`}
                  />

                  {/* Content */}
                  <div
                    className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                      selectedVersion === item.versionId
                        ? 'border-blue-300 bg-blue-50'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                    onClick={() =>
                      setSelectedVersion(
                        selectedVersion === item.versionId ? null : item.versionId
                      )
                    }
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <ActionBadge action={item.action} />
                        <span className="font-medium text-slate-900">
                          版本 {item.versionId}
                        </span>
                      </div>
                      <span className="text-sm text-slate-500">
                        {new Date(item.timestamp).toLocaleString('zh-CN')}
                      </span>
                    </div>

                    <div className="text-sm text-slate-600">
                      {item.changes.map((change, i) => (
                        <div key={i}>• {change}</div>
                      ))}
                    </div>

                    {/* Expanded details */}
                    {selectedVersion === item.versionId && (
                      <div className="mt-4 pt-4 border-t border-slate-200">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-slate-500">版本 ID:</span>
                            <span className="ml-2 text-slate-900">{item.versionId}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">时间戳:</span>
                            <span className="ml-2 text-slate-900">
                              {new Date(item.timestamp).toISOString()}
                            </span>
                          </div>
                          {item.txHash && (
                            <div className="col-span-2">
                              <span className="text-slate-500">交易哈希:</span>
                              <span className="ml-2 font-mono text-xs text-slate-900">
                                {item.txHash}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-6 p-4 bg-slate-50 rounded-xl">
        <div className="text-sm text-slate-600">
          <strong>说明：</strong>
          DID Document 的每次更新都会生成新版本并记录在链上。
          版本历史不可篡改，可用于审计和追溯。
        </div>
      </div>
    </div>
  )
}

function ActionBadge({ action }: { action: 'create' | 'update' | 'deactivate' }) {
  const config = {
    create: { bg: 'bg-green-100', text: 'text-green-700', label: '创建' },
    update: { bg: 'bg-blue-100', text: 'text-blue-700', label: '更新' },
    deactivate: { bg: 'bg-red-100', text: 'text-red-700', label: '停用' },
  }[action]

  return (
    <span className={`px-2 py-0.5 text-xs font-medium rounded ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  )
}
