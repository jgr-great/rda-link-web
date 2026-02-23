import { apiClient } from './client'
import type { PatchMeRequest, BindDIDRequest, DataResponse } from './types'
import type { IdentityResponse } from '@/types'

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
}
