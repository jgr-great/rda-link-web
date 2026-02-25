import { apiClient } from './client'
import type { PatchMeRequest, BindDIDRequest, DataResponse } from './types'
import type { IdentityResponse } from '../types'
import type {
  AvailableRole,
  InviteValidation,
  MyScopeInfo,
  IdentityApplication,
  ApplyIdentityRequest,
} from '../types/identity'

export const identityApi = {
  async getMe(): Promise<IdentityResponse> {
    const res = await apiClient.get<DataResponse<IdentityResponse>>('/identity/me')
    return res.data.data
  },

  async patchMe(data: PatchMeRequest): Promise<IdentityResponse> {
    const res = await apiClient.patch<DataResponse<IdentityResponse>>('/identity/me', data)
    return res.data.data
  },

  async bindMyDID(did: string): Promise<void> {
    await apiClient.post('/identity/me/did', { did } as BindDIDRequest)
  },

  async unbindMyDID(): Promise<void> {
    await apiClient.delete('/identity/me/did')
  },

  async listMyIdentities(): Promise<IdentityResponse[]> {
    const res = await apiClient.get<DataResponse<IdentityResponse[]>>('/identity/identities')
    return res.data.data
  },

  // ─── My Scopes ─────────────────────────────────────────────────

  async getMyScopes(): Promise<MyScopeInfo[]> {
    const res = await apiClient.get<DataResponse<MyScopeInfo[]>>('/scopes/my')
    return res.data.data
  },

  // ─── Role Application ───────────────────────────────────────────

  async getAvailableRoles(): Promise<AvailableRole[]> {
    const res = await apiClient.get<DataResponse<AvailableRole[]>>(
      '/scopes/available-roles',
    )
    return res.data.data
  },

  async applyRole(scopeId: string, roleId: string): Promise<void> {
    await apiClient.post('/identity/apply', {
      scope_id: scopeId,
      role_id: roleId,
    })
  },

  async validateInvite(token: string): Promise<InviteValidation> {
    const res = await apiClient.get<DataResponse<InviteValidation>>(`/invites/${token}`)
    return res.data.data
  },

  // ─── Identity Applications (platform-level) ─────────────────────

  async applyIdentity(data: ApplyIdentityRequest): Promise<IdentityApplication> {
    const res = await apiClient.post<DataResponse<IdentityApplication>>(
      '/identity/me/applications',
      data,
    )
    return res.data.data
  },

  async listMyIdentityApplications(): Promise<IdentityApplication[]> {
    const res = await apiClient.get<DataResponse<IdentityApplication[]>>(
      '/identity/me/applications',
    )
    return res.data.data
  },
}
