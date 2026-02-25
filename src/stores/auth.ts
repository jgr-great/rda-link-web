import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { IdentitySummary, IdentityLevel, UserRole, DIDDocument, DIDCapability } from '@/types'
import type { LoginResponse } from '@/api/types'
import { useIdentityStore } from './identity'

interface AuthState {
  isLoggedIn: boolean
  identity: IdentitySummary | null
  accessToken: string | null
  refreshToken: string | null

  // Wallet (managed by wagmi, synced here)
  isWalletConnected: boolean
  walletAddress: string | null
  chainId: number | null

  // DID
  hasDID: boolean
  did: string | null
  didDocument: DIDDocument | null
  capabilities: DIDCapability[]

  identityLevel: IdentityLevel
  currentRole: UserRole

  // Actions
  login: (response: LoginResponse) => void
  logout: () => void
  connectWallet: (address: string, chainId: number) => void
  disconnectWallet: () => void
  syncWalletState: (isConnected: boolean, address: string | undefined, chainId: number | undefined) => void
  setDID: (did: string, document: DIDDocument) => void
  clearDID: () => void
  updateCapabilities: (capabilities: DIDCapability[]) => void
  setRole: (role: UserRole) => void
  recalculateIdentityLevel: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isLoggedIn: false,
      identity: null,
      accessToken: null,
      refreshToken: null,
      isWalletConnected: false,
      walletAddress: null,
      chainId: null,
      hasDID: false,
      did: null,
      didDocument: null,
      capabilities: [],
      identityLevel: 0,
      currentRole: 'guest',

      login: (response) => {
        const hasDID = !!response.identity.did
        set({
          isLoggedIn: true,
          identity: response.identity,
          accessToken: response.access_token,
          refreshToken: response.refresh_token,
          hasDID,
          did: response.identity.did,
        })
        get().recalculateIdentityLevel()

        import('@/api/identity').then(({ identityApi }) => {
          identityApi.getMyInstances()
            .then((instances) => useIdentityStore.getState().setInstances(instances))
            .catch(() => {})
        })
      },

      logout: () => {
        set({
          isLoggedIn: false,
          identity: null,
          accessToken: null,
          refreshToken: null,
          hasDID: false,
          did: null,
          didDocument: null,
          capabilities: [],
          identityLevel: 0,
          currentRole: 'guest',
        })
        useIdentityStore.getState().clear()
      },

      connectWallet: (address, chainId) => {
        set({
          isWalletConnected: true,
          walletAddress: address,
          chainId,
        })
        get().recalculateIdentityLevel()
      },

      disconnectWallet: () => {
        set({
          isWalletConnected: false,
          walletAddress: null,
          chainId: null,
        })
        get().recalculateIdentityLevel()
      },

      syncWalletState: (isConnected, address, chainId) => {
        const state = get()

        if (isConnected && address) {
          if (state.walletAddress !== address) {
            set({
              isWalletConnected: true,
              walletAddress: address,
              chainId: chainId || null,
            })
          } else {
            set({
              isWalletConnected: true,
              chainId: chainId || null,
            })
          }
        } else {
          if (state.isWalletConnected) {
            set({
              isWalletConnected: false,
              walletAddress: null,
              chainId: null,
            })
          }
        }

        get().recalculateIdentityLevel()
      },

      setDID: (did, document) => {
        const capabilities = (document.natp?.capabilities as DIDCapability[]) || []
        set({
          hasDID: true,
          did,
          didDocument: document,
          capabilities,
        })
        get().recalculateIdentityLevel()
      },

      clearDID: () => {
        set({
          hasDID: false,
          did: null,
          didDocument: null,
          capabilities: [],
        })
        get().recalculateIdentityLevel()
      },

      updateCapabilities: (capabilities) => {
        const doc = get().didDocument
        set({
          capabilities,
          didDocument: doc ? {
            ...doc,
            natp: doc.natp ? { ...doc.natp, capabilities } : undefined,
          } : null,
        })
        get().recalculateIdentityLevel()
      },

      setRole: (role) => {
        set({ currentRole: role })
      },

      recalculateIdentityLevel: () => {
        const { isLoggedIn, isWalletConnected, hasDID, capabilities } = get()
        const level = calculateIdentityLevel(isLoggedIn, isWalletConnected, hasDID, capabilities)
        set({ identityLevel: level })
      },
    }),
    {
      name: 'rda-link-auth',
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        identity: state.identity,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        did: state.did,
        didDocument: state.didDocument,
        capabilities: state.capabilities,
        hasDID: state.hasDID,
        currentRole: state.currentRole,
      }),
    }
  )
)

function calculateIdentityLevel(
  isLoggedIn: boolean,
  isWalletConnected: boolean,
  hasDID: boolean,
  capabilities: DIDCapability[]
): IdentityLevel {
  if (!isLoggedIn) return 0
  if (!isWalletConnected) return 0
  if (!hasDID) return 1

  const hasAdvancedCapability = capabilities.some((cap) =>
    ['AUDIT_ATTEST', 'ASSET_HOST', 'TICKET_ISSUE'].includes(cap)
  )

  if (hasAdvancedCapability) return 3

  return 2
}

export const useIsAuthenticated = () => useAuthStore((s) => s.isLoggedIn)
export const useIdentityLevel = () => useAuthStore((s) => s.identityLevel)
export const useWalletAddress = () => useAuthStore((s) => s.walletAddress)
export const useCurrentDID = () => useAuthStore((s) => s.did)
export const useCapabilities = () => useAuthStore((s) => s.capabilities)
export const useDIDDocument = () => useAuthStore((s) => s.didDocument)

export const useHasCapability = (capability: DIDCapability) => {
  return useAuthStore((s) => s.capabilities.includes(capability))
}

export const useIsController = (did: string | undefined) => {
  return useAuthStore((s) => {
    if (!did || !s.did) return false
    return s.did === did
  })
}

export const useAuthState = () => {
  return useAuthStore((s) => ({
    isLoggedIn: s.isLoggedIn,
    isWalletConnected: s.isWalletConnected,
    hasDID: s.hasDID,
    identityLevel: s.identityLevel,
    identity: s.identity,
    walletAddress: s.walletAddress,
    did: s.did,
    capabilities: s.capabilities,
  }))
}
