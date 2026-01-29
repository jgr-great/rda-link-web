import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, IdentityLevel, UserRole, DIDDocument, DIDCapability } from '@/types'

interface AuthState {
  // Web2 Auth
  isLoggedIn: boolean
  user: User | null
  accessToken: string | null

  // Wallet
  isWalletConnected: boolean
  walletAddress: string | null
  chainId: number | null

  // DID
  hasDID: boolean
  did: string | null
  didDocument: DIDDocument | null
  capabilities: DIDCapability[]

  // Computed
  identityLevel: IdentityLevel

  // Dev: Role Switcher
  currentRole: UserRole

  // Actions
  login: (user: User, token: string) => void
  logout: () => void
  connectWallet: (address: string, chainId: number) => void
  disconnectWallet: () => void
  syncWalletState: (isConnected: boolean, address: string | undefined, chainId: number | undefined) => void
  setDID: (did: string, document: DIDDocument) => void
  clearDID: () => void
  updateCapabilities: (capabilities: DIDCapability[]) => void
  updateUser: (updates: Partial<User>) => void
  setRole: (role: UserRole) => void
  recalculateIdentityLevel: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      isLoggedIn: false,
      user: null,
      accessToken: null,
      isWalletConnected: false,
      walletAddress: null,
      chainId: null,
      hasDID: false,
      did: null,
      didDocument: null,
      capabilities: [],
      identityLevel: 0,
      currentRole: 'guest',

      // Actions
      login: (user, token) => {
        set({
          isLoggedIn: true,
          user,
          accessToken: token,
        })
        // 重新计算 level
        get().recalculateIdentityLevel()
      },

      logout: () => {
        set({
          isLoggedIn: false,
          user: null,
          accessToken: null,
          // 保留钱包连接状态，让 wagmi 管理
          // 但清除 DID 相关状态
          hasDID: false,
          did: null,
          didDocument: null,
          capabilities: [],
          identityLevel: 0,
          currentRole: 'guest',
        })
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
          // 钱包断开时也清除 DID
          hasDID: false,
          did: null,
          didDocument: null,
          capabilities: [],
        })
        get().recalculateIdentityLevel()
      },

      // 同步 wagmi 钱包状态
      syncWalletState: (isConnected, address, chainId) => {
        const state = get()
        
        if (isConnected && address) {
          // 钱包已连接
          if (state.walletAddress !== address) {
            // 地址变化，可能是切换了账户
            set({
              isWalletConnected: true,
              walletAddress: address,
              chainId: chainId || null,
              // 地址变化时清除旧 DID
              hasDID: false,
              did: null,
              didDocument: null,
              capabilities: [],
            })
          } else {
            // 只是 chainId 变化
            set({
              isWalletConnected: true,
              chainId: chainId || null,
            })
          }
        } else {
          // 钱包断开
          if (state.isWalletConnected) {
            set({
              isWalletConnected: false,
              walletAddress: null,
              chainId: null,
              hasDID: false,
              did: null,
              didDocument: null,
              capabilities: [],
            })
          }
        }
        
        get().recalculateIdentityLevel()
      },

      setDID: (did, document) => {
        const capabilities = (document.natp?.capabilities as DIDCapability[]) || ['TICKET_REQUEST', 'ASSET_VIEW']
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
          // 同时更新 DID Document
          didDocument: doc ? {
            ...doc,
            natp: doc.natp ? { ...doc.natp, capabilities } : undefined,
          } : null,
        })
        get().recalculateIdentityLevel()
      },

      updateUser: (updates) => {
        const user = get().user
        if (user) {
          set({ user: { ...user, ...updates } })
          get().recalculateIdentityLevel()
        }
      },

      setRole: (role) => {
        set({ currentRole: role })
      },

      recalculateIdentityLevel: () => {
        const { isLoggedIn, isWalletConnected, hasDID, user, capabilities } = get()
        const level = calculateIdentityLevel(isLoggedIn, isWalletConnected, hasDID, user, capabilities)
        set({ identityLevel: level })
      },
    }),
    {
      name: 'rda-link-auth',
      partialize: (state) => ({
        isLoggedIn: state.isLoggedIn,
        user: state.user,
        accessToken: state.accessToken,
        // 不持久化钱包状态，由 wagmi 管理
        // walletAddress: state.walletAddress,
        did: state.did,
        didDocument: state.didDocument,
        capabilities: state.capabilities,
        hasDID: state.hasDID,
        currentRole: state.currentRole,
      }),
    }
  )
)

// 计算身份等级
function calculateIdentityLevel(
  isLoggedIn: boolean,
  isWalletConnected: boolean,
  hasDID: boolean,
  user: User | null,
  capabilities: DIDCapability[]
): IdentityLevel {
  // 未登录
  if (!isLoggedIn) {
    return 0
  }
  
  // Level 0: 已登录但未连接钱包
  if (!isWalletConnected) {
    return 0
  }
  
  // Level 1: 已连接钱包但未创建 DID
  if (!hasDID) {
    return 1
  }
  
  // Level 2: 已创建 DID
  // Level 3: 已完成 KYC 或有高级能力
  const hasAdvancedCapability = capabilities.some((cap) =>
    ['ASSET_INVEST', 'ASSET_INVEST_ACCREDITED', 'AUDIT_ATTEST', 'ASSET_ISSUE'].includes(cap)
  )
  
  if (user?.kycStatus === 'VERIFIED' || hasAdvancedCapability) {
    return 3
  }
  
  return 2
}

// ============================================================================
// Selector Hooks
// ============================================================================

export const useIsAuthenticated = () => useAuthStore((s) => s.isLoggedIn)
export const useIdentityLevel = () => useAuthStore((s) => s.identityLevel)
export const useWalletAddress = () => useAuthStore((s) => s.walletAddress)
export const useCurrentDID = () => useAuthStore((s) => s.did)
export const useCapabilities = () => useAuthStore((s) => s.capabilities)
export const useDIDDocument = () => useAuthStore((s) => s.didDocument)

// 检查是否有特定能力
export const useHasCapability = (capability: DIDCapability) => {
  return useAuthStore((s) => s.capabilities.includes(capability))
}

// 检查是否是 DID 的控制者
export const useIsController = (did: string | undefined) => {
  return useAuthStore((s) => {
    if (!did || !s.did) return false
    return s.did === did
  })
}

// 获取完整认证状态
export const useAuthState = () => {
  return useAuthStore((s) => ({
    isLoggedIn: s.isLoggedIn,
    isWalletConnected: s.isWalletConnected,
    hasDID: s.hasDID,
    identityLevel: s.identityLevel,
    user: s.user,
    walletAddress: s.walletAddress,
    did: s.did,
    capabilities: s.capabilities,
  }))
}
