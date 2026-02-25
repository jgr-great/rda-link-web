import { useEffect } from 'react'
import { useConnection } from 'wagmi'
import { useAuthStore } from '../stores/auth'
import { didApi } from '../api/did'

export function useWalletSync() {
  const { address, isConnected, chainId } = useConnection()
  const syncWalletState = useAuthStore((s) => s.syncWalletState)
  const setDID = useAuthStore((s) => s.setDID)
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn)
  const hasDID = useAuthStore((s) => s.hasDID)

  useEffect(() => {
    syncWalletState(isConnected, address, chainId)
  }, [isConnected, address, chainId, syncWalletState])

  useEffect(() => {
    if (!isLoggedIn || !isConnected || !address || !chainId || hasDID) return

    let cancelled = false

    const checkDID = async () => {
      try {
        const result = await didApi.lookupByAddress(address, chainId)
        if (!cancelled && result.total > 0 && result.documents.length > 0) {
          const doc = result.documents[0]
          if (doc.id) {
            setDID(doc.id, doc)
          }
        }
      } catch {
        // 404 or other errors - no DID for this address
      }
    }

    checkDID()
    return () => { cancelled = true }
  }, [address, chainId, isConnected, isLoggedIn, hasDID, setDID])

  return { address, isConnected, chainId }
}

export function useWalletState() {
  const { address, isConnected, chainId, isConnecting, isReconnecting } = useConnection()
  const storeAddress = useAuthStore((s) => s.walletAddress)
  const isWalletConnected = useAuthStore((s) => s.isWalletConnected)

  return {
    wagmiAddress: address,
    wagmiConnected: isConnected,
    wagmiChainId: chainId,
    isConnecting,
    isReconnecting,
    storeAddress,
    storeConnected: isWalletConnected,
    isSynced: isConnected === isWalletConnected && address === storeAddress,
  }
}
