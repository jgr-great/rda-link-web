import { apiClient } from './client'
import type { PatchMeRequest, BindDIDRequest, DataResponse } from './types'
import type { IdentityResponse } from '@/types'
import type { IdentityInstance, AvailableIdentityType, InviteValidation } from '@/types/identity'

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

  // ─── Identity Instance Operations ───────────────────────────────

  async getMyInstances(): Promise<IdentityInstance[]> {
    const res = await apiClient.get<DataResponse<IdentityInstance[]>>('/identity/my')
    return res.data.data
  },

  async getActiveInstance(): Promise<IdentityInstance> {
    const res = await apiClient.get<DataResponse<IdentityInstance>>('/identity/active')
    return res.data.data
  },

  async switchActive(instanceId: string): Promise<IdentityInstance> {
    const res = await apiClient.put<DataResponse<IdentityInstance>>('/identity/active', {
      identity_instance_id: instanceId,
    })
    return res.data.data
  },

  async getAvailableTypes(): Promise<AvailableIdentityType[]> {
    const res = await apiClient.get<DataResponse<AvailableIdentityType[]>>(
      '/identity-types/available',
    )
    return res.data.data
  },

  async apply(scopeId: string, identityTypeId: string): Promise<void> {
    await apiClient.post('/identity/apply', {
      scope_id: scopeId,
      identity_type_id: identityTypeId,
    })
  },

  async validateInvite(token: string): Promise<InviteValidation> {
    const res = await apiClient.get<DataResponse<InviteValidation>>(`/invites/${token}`)
    return res.data.data
  },
}
