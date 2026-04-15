import { useState } from 'react'
import { Card } from '@/components/ui/Card'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminRolesApi } from '@/api/admin'
import { getRoleTemplates, getPermissionOptions } from '@/constants'
import type { ScopeType } from '@/types/identity'

type CreateMode = 'template' | 'custom'

export function CreateRolePage({
  scopeId,
  scopeType,
  onCancel,
  onSuccess,
}: {
  scopeId: string
  scopeType: ScopeType
  onCancel: () => void
  onSuccess: () => void
}) {
  const [mode, setMode] = useState<CreateMode>('template')
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [selectedPerms, setSelectedPerms] = useState<string[]>([])
  const [customPermInput, setCustomPermInput] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const templates = getRoleTemplates(scopeType)
  const permOptions = getPermissionOptions(scopeType)

  const handleSelectTemplate = (tpl: { id: string; name: string; permissions: string[] }) => {
    setSelectedTemplateId(tpl.id)
    setName(tpl.name)
    setSelectedPerms([...tpl.permissions])
  }

  const togglePresetPerm = (key: string) => {
    setSelectedPerms((prev) =>
      prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]
    )
  }

  const addCustomPerm = () => {
    const key = customPermInput.trim()
    if (key && /^[a-z0-9_]+:[a-z0-9_]+$/i.test(key) && !selectedPerms.includes(key)) {
      setSelectedPerms((prev) => [...prev, key])
      setCustomPermInput('')
    }
  }

  const removePerm = (key: string) => {
    setSelectedPerms((prev) => prev.filter((p) => p !== key))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || selectedPerms.length === 0) return
    try {
      setSubmitting(true)
      setError(null)
      const role = await adminRolesApi.create(scopeId, { name: name.trim() })
      await adminRolesApi.setPermissions(role.id, selectedPerms)
      onSuccess()
    } catch (err: any) {
      setError(err.message || '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onCancel}
          className="text-sm text-slate-500 hover:text-slate-700 flex items-center gap-1"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          返回角色列表
        </button>
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-slate-900 mb-6">创建角色</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <ErrorAlert message={error} />}

          <div>
            <span className="block text-sm font-medium text-slate-700 mb-3">创建方式</span>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="createMode"
                  checked={mode === 'template'}
                  onChange={() => setMode('template')}
                  className="text-blue-600"
                />
                <span className="text-sm">从模板创建</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="createMode"
                  checked={mode === 'custom'}
                  onChange={() => {
                    setMode('custom')
                    setSelectedTemplateId(null)
                    setName('')
                    setSelectedPerms([])
                  }}
                  className="text-blue-600"
                />
                <span className="text-sm">自定义创建</span>
              </label>
            </div>
          </div>

          {mode === 'template' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-3">选择模板</label>
              <div className="grid gap-3 sm:grid-cols-2">
                {templates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                      selectedTemplateId === tpl.id
                        ? 'border-blue-500 bg-blue-50 text-blue-900'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span className="font-medium">{tpl.name}</span>
                    <span className="text-slate-500 block mt-0.5">{tpl.description}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">角色名称 *</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="如: 管理员、分析师"
              className="w-full max-w-md px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">权限配置 *</label>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <span className="text-xs text-slate-500 mb-2 block">预设权限（可多选）</span>
                <div className="space-y-2 max-h-56 overflow-y-auto border border-slate-200 rounded-lg p-3 bg-slate-50">
                  {permOptions.map((opt) => (
                    <label key={opt.key} className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedPerms.includes(opt.key)}
                        onChange={() => togglePresetPerm(opt.key)}
                        className="mt-0.5 rounded text-blue-600 shrink-0"
                      />
                      <span className="text-sm">
                        <span className="font-mono">{opt.key}</span>
                        <span className="text-slate-500 ml-1">{opt.description}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-500 mb-2 block">已选权限</span>
                <div className="flex flex-wrap gap-2 min-h-[2rem] p-3 border border-slate-200 rounded-lg bg-white">
                  {selectedPerms.length === 0 ? (
                    <span className="text-xs text-slate-400">暂无，请从左侧选择或下方添加</span>
                  ) : (
                    selectedPerms.map((key) => (
                      <span
                        key={key}
                        className="inline-flex items-center gap-1 text-xs font-mono bg-slate-200 text-slate-800 px-2 py-1 rounded"
                      >
                        {key}
                        <button
                          type="button"
                          onClick={() => removePerm(key)}
                          className="text-slate-500 hover:text-red-600"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
                <div className="flex gap-2 mt-2">
                  <input
                    type="text"
                    value={customPermInput}
                    onChange={(e) => setCustomPermInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomPerm())}
                    placeholder="resource:action 自定义权限"
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={addCustomPerm}
                    className="px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200"
                  >
                    + 添加
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={submitting || !name.trim() || selectedPerms.length === 0}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {submitting ? '创建中...' : '创建'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  )
}
