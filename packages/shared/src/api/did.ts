import { apiClient } from './client'
import type {
  DIDRegisterRequest,
  DIDRegisterResponse,
  DIDListRequest,
  ListDIDsResponse,
  DIDUpdateRequest,
  DIDUpdateResponse,
  DIDDeactivateRequest,
  DIDDeactivateResponse,
} from './types'
import type { DIDResolutionResult, LookupByAddressResponse } from '../types'

export const didApi = {
  async register(data: DIDRegisterRequest): Promise<DIDRegisterResponse> {
    const res = await apiClient.post<DIDRegisterResponse>('/did/register', data)
    return res.data
  },

  async list(params?: DIDListRequest): Promise<ListDIDsResponse> {
    const res = await apiClient.get<ListDIDsResponse>('/did/list', { params })
    return res.data
  },

  async resolve(
    did: string,
    options?: { noCache?: boolean; versionId?: string; versionTime?: string }
  ): Promise<DIDResolutionResult> {
    const res = await apiClient.get<DIDResolutionResult>(
      `/did/resolve/${encodeURIComponent(did)}`,
      { params: options }
    )
    return res.data
  },

  async update(did: string, data: DIDUpdateRequest): Promise<DIDUpdateResponse> {
    const res = await apiClient.patch<DIDUpdateResponse>(
      `/did/update/${encodeURIComponent(did)}`,
      data
    )
    return res.data
  },

  async deactivate(did: string, data: DIDDeactivateRequest): Promise<DIDDeactivateResponse> {
    const res = await apiClient.delete<DIDDeactivateResponse>(
      `/did/deactivate/${encodeURIComponent(did)}`,
      { data }
    )
    return res.data
  },

  async lookupByAddress(address: string, chainId: number): Promise<LookupByAddressResponse> {
    const res = await apiClient.get<LookupByAddressResponse>('/did/lookup/address', {
      params: { address, chain_id: chainId },
    })
    return res.data
  },
}
