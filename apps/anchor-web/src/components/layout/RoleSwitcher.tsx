import { useState, useEffect } from 'react'
import { adminIdentityTypesApi } from '@/api/admin'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types'
import type { IdentityType } from '@/types/identity'

const IDENTITY_TYPE_TO_ROLE: Record<string, UserRole> = {
  'default-user': 'user',
  investor: 'user',
  issuer: 'institution',
  expert: 'expert',
  admin: 'admin',
}

export function RoleSwitcher() {
  const { currentRole, setRole } = useAuthStore()
  const [types, setTypes] = useState<IdentityType[]>([])

  useEffect(() => {
    adminIdentityTypesApi
      .list()
      .then((res) => setTypes(res.items))
      .catch(() => {})
  }, [])

  const options: { value: UserRole; label: string }[] = [
    { value: 'guest', label: '游客' },
    ...types.map((t) => ({
      value: IDENTITY_TYPE_TO_ROLE[t.slug] ?? ('user' as UserRole),
      label: t.name,
    })),
  ]

  const seen = new Set<UserRole>()
  const dedupedOptions = options.filter((o) => {
    if (seen.has(o.value)) return false
    seen.add(o.value)
    return true
  })

  return (
    <div className="flex items-center gap-2">
      <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider shrink-0">
        身份
      </span>
      <select
        value={currentRole}
        onChange={(e) => setRole(e.target.value as UserRole)}
        className="flex-1 min-w-0 px-2 py-1 text-xs border border-slate-200 rounded-md bg-slate-50 text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        {dedupedOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  )
}
