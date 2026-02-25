import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useIdentityStore, useActiveIdentity } from '@/stores/identity'
import { identityApi } from '@/api/identity'

export function IdentitySwitcher() {
  const [open, setOpen] = useState(false)
  const [switching, setSwitching] = useState<string | null>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const activeIdentity = useActiveIdentity()
  const { instances, setActive, setInstances } = useIdentityStore()

  useEffect(() => {
    if (instances.length === 0) {
      identityApi.getMyInstances().then(setInstances).catch(() => {})
    }
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [open])

  if (!activeIdentity && instances.length === 0) return null

  const handleSwitch = async (instanceId: string) => {
    try {
      setSwitching(instanceId)
      const updated = await identityApi.switchActive(instanceId)
      setActive(updated)
      const refreshed = await identityApi.getMyInstances()
      setInstances(refreshed)
      setOpen(false)
    } catch {
      // silently fail
    } finally {
      setSwitching(null)
    }
  }

  const displayName = activeIdentity
    ? `${activeIdentity.identity_type.name} @ ${activeIdentity.scope.name}`
    : '选择身份'

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-1.5 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
      >
        <span className="max-w-[180px] truncate">{displayName}</span>
        <svg className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-72 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50">
          <div className="px-3 py-1.5 text-xs font-medium text-slate-400 uppercase tracking-wider">
            切换身份
          </div>

          <div className="max-h-64 overflow-y-auto">
            {instances.map((instance) => {
              const isCurrent = instance.id === activeIdentity?.id
              const isPending = instance.status === 'pending'
              const disabled = isPending || isCurrent || switching !== null

              return (
                <button
                  key={instance.id}
                  onClick={() => !disabled && handleSwitch(instance.id)}
                  disabled={disabled}
                  className={`w-full text-left px-3 py-2.5 text-sm transition-colors ${
                    isCurrent
                      ? 'bg-blue-50'
                      : isPending
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:bg-slate-50 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        {isCurrent && <span className="text-blue-600">•</span>}
                        <span className={`font-medium truncate ${isCurrent ? 'text-blue-700' : 'text-slate-900'}`}>
                          {instance.identity_type.name}
                        </span>
                        <span className="text-slate-400 shrink-0">@</span>
                        <span className="text-slate-500 truncate">{instance.scope.name}</span>
                      </div>
                    </div>
                    <div className="shrink-0 ml-2">
                      {isCurrent && (
                        <span className="text-xs text-blue-600">当前</span>
                      )}
                      {isPending && (
                        <span className="text-xs text-amber-600">待审批</span>
                      )}
                      {switching === instance.id && (
                        <span className="text-xs text-slate-500">切换中...</span>
                      )}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="border-t border-slate-100 mt-1 pt-1">
            <Link
              to="/settings/identities"
              onClick={() => setOpen(false)}
              className="block px-3 py-2 text-sm text-blue-600 hover:bg-blue-50 transition-colors"
            >
              管理我的身份
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
