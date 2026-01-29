import { useEffect, useRef } from 'react'
import { useConnection } from 'wagmi'
import { useAuthStore } from '@/stores/auth'
import { walletApi } from '@/api'

/**
 * 钱包状态同步 Hook
 * 
 * 监听 wagmi 的钱包状态变化，同步到 auth store
 * 处理钱包连接、断开、切换账户等情况
 */
export function useWalletSync() {
  const { address, isConnected, chainId } = useConnection()
  const syncWalletState = useAuthStore((s) => s.syncWalletState)
  const setDID = useAuthStore((s) => s.setDID)
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const hasDID = useAuthStore((s) => s.hasDID)
  
  // 记录上一次的地址，用于检测账户切换
  const prevAddressRef = useRef<string | undefined>(undefined)
  
  // 同步钱包连接状态
  useEffect(() => {
    syncWalletState(isConnected, address, chainId)
  }, [isConnected, address, chainId, syncWalletState])
  
  // 检测账户切换，检查新地址是否有 DID
  useEffect(() => {
    const checkDID = async () => {
      // 只在登录状态且地址变化时检查
      if (!isLoggedIn || !isConnected || !address) return
      
      // 检查是否是地址变化
      if (prevAddressRef.current === address) return
      prevAddressRef.current = address
      
      // 如果已经有 DID 就不重复检查
      if (hasDID) return
      
      try {
        const result = await walletApi.checkDID(address)
        if (result.hasDID && result.did && result.didDocument) {
          setDID(result.did, result.didDocument)
        }
      } catch (error) {
        console.error('Failed to check DID for wallet:', error)
      }
    }
    
    checkDID()
  }, [address, isConnected, isLoggedIn, hasDID, setDID])
  
  return {
    address,
    isConnected,
    chainId,
  }
}

/**
 * 简化的钱包状态 Hook
 * 只返回状态，不触发副作用
 */
export function useWalletState() {
  const { address, isConnected, chainId, isConnecting, isReconnecting } = useConnection()
  const storeAddress = useAuthStore((s) => s.walletAddress)
  const isWalletConnected = useAuthStore((s) => s.isWalletConnected)
  
  return {
    // wagmi 状态
    wagmiAddress: address,
    wagmiConnected: isConnected,
    wagmiChainId: chainId,
    isConnecting,
    isReconnecting,
    
    // store 状态
    storeAddress,
    storeConnected: isWalletConnected,
    
    // 状态是否同步
    isSynced: isConnected === isWalletConnected && address === storeAddress,
  }
}
