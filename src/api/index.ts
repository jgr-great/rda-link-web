export { apiClient, IS_MOCK } from './client'
export { authApi } from './auth'
export { identityApi } from './identity'
export { didApi } from './did'
export { capabilitiesApi } from './capabilities'
export { assetsApi } from './assets'
export { endorsementsApi } from './endorsements'
export {
  adminIdentityTypesApi,
  adminScopesApi,
  adminRolesApi,
  adminUserRolesApi,
  adminInvitesApi,
  adminApplicationsApi,
  adminIdentityApplicationsApi,
} from './admin'

export type * from './types'
