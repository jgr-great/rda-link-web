import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IdentityInstance } from '@/types/identity'

interface IdentityState {
  instances: IdentityInstance[]
  activeInstanceId: string | null

  setInstances: (instances: IdentityInstance[]) => void
  setActive: (instance: IdentityInstance) => void
  clear: () => void
}

export const useIdentityStore = create<IdentityState>()(
  persist(
    (set) => ({
      instances: [],
      activeInstanceId: null,

      setInstances: (instances) => {
        const active = instances.find((i) => i.is_active)
        set({
          instances,
          activeInstanceId: active?.id ?? instances[0]?.id ?? null,
        })
      },

      setActive: (instance) => {
        set((state) => ({
          activeInstanceId: instance.id,
          instances: state.instances.map((i) => ({
            ...i,
            is_active: i.id === instance.id,
          })),
        }))
      },

      clear: () => {
        set({ instances: [], activeInstanceId: null })
      },
    }),
    {
      name: 'rda-link-identity',
      partialize: (state) => ({
        activeInstanceId: state.activeInstanceId,
      }),
    },
  ),
)

export const useActiveIdentity = () =>
  useIdentityStore((s) => s.instances.find((i) => i.id === s.activeInstanceId) ?? null)

export const useIdentityInstances = () =>
  useIdentityStore((s) => s.instances)
