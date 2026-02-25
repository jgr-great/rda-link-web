import { Link } from 'react-router-dom'

interface UpgradeBannerProps {
  isLoggedIn: boolean
  isConnected: boolean
  identityLevel: number
}

export function UpgradeBanner({ isLoggedIn, isConnected, identityLevel }: UpgradeBannerProps) {
  if (!isLoggedIn || identityLevel >= 2) return null

  return (
    <div className="bg-blue-600 text-white text-sm py-2 px-4 text-center">
      {!isConnected && (
        <>
          连接钱包以解锁更多功能{' '}
          <Link to="/connect-wallet" className="underline font-medium">
            立即连接
          </Link>
        </>
      )}
      {isConnected && identityLevel === 1 && (
        <>
          创建 DID 以获得完整权限{' '}
          <Link to="/did/create" className="underline font-medium">
            立即创建
          </Link>
        </>
      )}
    </div>
  )
}
