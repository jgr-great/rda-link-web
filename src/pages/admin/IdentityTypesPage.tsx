import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/Card'
import { Modal, ModalActions } from '@/components/ui/Modal'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorAlert } from '@/components/ui/ErrorAlert'
import { adminIdentityTypesApi } from '@/api/admin'
import type { IdentityType } from '@/types/identity'

export function IdentityTypesPage() {
  const [types, setTypes] = useState<IdentityType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<IdentityType | null>(null)

  const fetchTypes = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await adminIdentityTypesApi.list()
      setTypes(data)
    } catch (err: any) {
      setError(err.message || '加载失败')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchTypes() }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除此身份类型？')) return
    try {
      await adminIdentityTypesApi.remove(id)
      await fetchTypes()
    } catch (err: any) {
      setError(err.message || '删除失败')
    }
  }

  const handleEdit = (type: IdentityType) => {
    setEditing(type)
    setShowForm(true)
  }

  const handleCreate = () => {
    setEditing(null)
    setShowForm(true)
  }

  const handleFormClose = () => {
    setShowForm(false)
    setEditing(null)
  }

  const handleFormSuccess = () => {
    handleFormClose()
    fetchTypes()
  }

  if (loading) return <LoadingSpinner />

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">平台身份类型</h2>
          <p className="text-sm text-slate-500 mt-1">管理全局身份类型定义，所有 Scope 自动继承</p>
        </div>
        <button
          onClick={handleCreate}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          + 创建身份类型
        </button>
      </div>

      {error && <ErrorAlert message={error} />}

      {types.length === 0 ? (
        <Card>
          <div className="text-center py-12 text-slate-500">
            <p className="text-lg mb-2">暂无身份类型</p>
            <p className="text-sm">点击上方按钮创建第一个平台身份类型</p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {types.map((type) => (
            <Card key={type.id} padding="md">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-base font-semibold text-slate-900">{type.name}</h3>
                    <span className="text-xs font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                      {type.slug}
                    </span>
                    {type.is_default && (
                      <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                        ★ 默认
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-500 mb-3">{type.description}</p>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                    <span>
                      默认权限:{' '}
                      {type.default_permissions.length > 0 ? (
                        <span className="text-slate-700">
                          {type.default_permissions.join(', ')}
                        </span>
                      ) : (
                        <span className="text-slate-400">无</span>
                      )}
                    </span>
                    <span>
                      自主申请:{' '}
                      <span className={type.allow_self_apply ? 'text-green-600' : 'text-slate-400'}>
                        {type.is_default ? '--（自动分配）' : type.allow_self_apply ? '允许' : '不允许（仅邀请）'}
                      </span>
                    </span>
                    {!type.is_default && type.allow_self_apply && (
                      <span>
                        需审批:{' '}
                        <span className={type.require_approval ? 'text-amber-600' : 'text-green-600'}>
                          {type.require_approval ? '是' : '否'}
                        </span>
                      </span>
                    )}
                    {type.scope_count !== undefined && (
                      <span>继承到: {type.scope_count} 个 Scope</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4 shrink-0">
                  <button
                    onClick={() => handleEdit(type)}
                    className="px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    编辑
                  </button>
                  {!type.is_default && (
                    <button
                      onClick={() => handleDelete(type.id)}
                      className="px-3 py-1.5 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      删除
                    </button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {showForm && (
        <IdentityTypeForm
          editing={editing}
          onClose={handleFormClose}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  )
}

// ─── Form Modal ─────────────────────────────────────────────────────

function IdentityTypeForm({
  editing,
  onClose,
  onSuccess,
}: {
  editing: IdentityType | null
  onClose: () => void
  onSuccess: () => void
}) {
  const [name, setName] = useState(editing?.name ?? '')
  const [slug, setSlug] = useState(editing?.slug ?? '')
  const [description, setDescription] = useState(editing?.description ?? '')
  const [isDefault, setIsDefault] = useState(editing?.is_default ?? false)
  const [allowSelfApply, setAllowSelfApply] = useState(editing?.allow_self_apply ?? true)
  const [requireApproval, setRequireApproval] = useState(editing?.require_approval ?? true)
  const [permissions, setPermissions] = useState(editing?.default_permissions.join(', ') ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || (!editing && !slug.trim())) return

    const permList = permissions
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean)

    try {
      setSubmitting(true)
      setError(null)

      if (editing) {
        await adminIdentityTypesApi.update(editing.id, {
          name: name.trim(),
          description: description.trim(),
          is_default: isDefault,
          allow_self_apply: allowSelfApply,
          require_approval: requireApproval,
          default_permissions: permList,
        })
      } else {
        await adminIdentityTypesApi.create({
          name: name.trim(),
          slug: slug.trim(),
          description: description.trim(),
          is_default: isDefault,
          allow_self_apply: allowSelfApply,
          require_approval: requireApproval,
          default_permissions: permList,
        })
      }
      onSuccess()
    } catch (err: any) {
      setError(err.message || '操作失败')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? '编辑身份类型' : '创建身份类型'}
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <ErrorAlert message={error} />}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">名称</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="如: 投资者"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {!editing && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              标识符
              <span className="text-slate-400 font-normal ml-1">（创建后不可修改）</span>
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
              placeholder="如: investor"
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">描述</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="简要描述该身份类型"
            rows={2}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            默认权限
            <span className="text-slate-400 font-normal ml-1">（逗号分隔）</span>
          </label>
          <input
            type="text"
            value={permissions}
            onChange={(e) => setPermissions(e.target.value)}
            placeholder="如: asset:view, portfolio:read"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-3 pt-2">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-slate-700">
              设为默认身份
              <span className="text-slate-400 ml-1">（新注册用户自动获得）</span>
            </span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={allowSelfApply}
              onChange={(e) => setAllowSelfApply(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-slate-700">允许用户自主申请</span>
          </label>

          {allowSelfApply && (
            <label className="flex items-center gap-3 ml-7">
              <input
                type="checkbox"
                checked={requireApproval}
                onChange={(e) => setRequireApproval(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-slate-700">申请需要管理员审批</span>
            </label>
          )}
        </div>

        <ModalActions>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={submitting || !name.trim() || (!editing && !slug.trim())}
            className="flex-1 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {submitting ? '提交中...' : editing ? '保存' : '创建'}
          </button>
        </ModalActions>
      </form>
    </Modal>
  )
}
