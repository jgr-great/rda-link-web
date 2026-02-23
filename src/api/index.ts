// API 服务层统一导出

export { apiClient, IS_MOCK } from './client'
export { authApi } from './auth'
export { walletApi } from './wallet'
export { didApi } from './did'
export { capabilitiesApi } from './capabilities'
export { assetsApi } from './assets'
export { endorsementsApi } from './endorsements'

// 类型导出
export type * from './types'
