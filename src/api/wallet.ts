import { apiClient, mockDelay, IS_MOCK } from './client'
import type { 
  WalletNonceResponse,
  WalletBindRequest,
  WalletCheckDIDResponse,
  ApiResponse,
} from './types'
import type { WalletBinding } from '@/types'
import { mockDIDDocuments } from '@/services/mock/data'

// ============================================================================
// Mock 数据
// ============================================================================

const mockWallets: WalletBinding[] = []

// ============================================================================
// Wallet API
// ============================================================================

export const walletApi = {
  /**
   * 获取签名 nonce
   */
  async getNonce(address: string): Promise<WalletNonceResponse> {
    if (IS_MOCK) {
      await mockDelay(200)
      const nonce = Math.random().toString(36).slice(2)
      return {
        nonce,
        message: `Sign this message to verify wallet ownership.\n\nWallet: ${address}\nNonce: ${nonce}\nTimestamp: ${new Date().toISOString()}`,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      }
    }
    const res = await apiClient.get<ApiResponse<WalletNonceResponse>>(`/wallet/nonce?address=${address}`)
    return res.data.data
  },

  /**
   * 绑定钱包
   */
  async bind(data: WalletBindRequest): Promise<WalletBinding> {
    if (IS_MOCK) {
      await mockDelay(500)
      const binding: WalletBinding = {
        address: data.address,
        chainId: 1,
        walletType: 'metamask',
        isPrimary: mockWallets.length === 0,
        boundAt: new Date().toISOString(),
      }
      mockWallets.push(binding)
      return binding
    }
    const res = await apiClient.post<ApiResponse<WalletBinding>>('/wallet/bind', data)
    return res.data.data
  },

  /**
   * 解绑钱包
   */
  async unbind(address: string, signature: string): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(500)
      const index = mockWallets.findIndex((w) => w.address === address)
      if (index > -1) {
        mockWallets.splice(index, 1)
      }
      return
    }
    await apiClient.post('/wallet/unbind', { address, signature })
  },

  /**
   * 获取绑定的钱包列表
   */
  async list(): Promise<WalletBinding[]> {
    if (IS_MOCK) {
      await mockDelay(200)
      return [...mockWallets]
    }
    const res = await apiClient.get<ApiResponse<WalletBinding[]>>('/wallet/list')
    return res.data.data
  },

  /**
   * 检查地址是否已有 DID
   */
  async checkDID(address: string): Promise<WalletCheckDIDResponse> {
    if (IS_MOCK) {
      await mockDelay(300)
      // 模拟：检查是否有对应的 DID
      const did = `did:natp:user:${address.toLowerCase().slice(2, 18)}`
      const doc = mockDIDDocuments[did]
      if (doc) {
        return {
          hasDID: true,
          did,
          didDocument: doc,
        }
      }
      return { hasDID: false }
    }
    const res = await apiClient.get<ApiResponse<WalletCheckDIDResponse>>(`/wallet/check-did?address=${address}`)
    return res.data.data
  },

  /**
   * 设置主钱包
   */
  async setPrimary(address: string): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(300)
      mockWallets.forEach((w) => {
        w.isPrimary = w.address === address
      })
      return
    }
    await apiClient.post('/wallet/set-primary', { address })
  },
}
