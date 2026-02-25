import { apiClient } from './client'
import type { DataResponse } from './types'
import type {
  IdentityType,
  Scope,
  ScopeIdentityType,
  Invite,
  Application,
  ScopeMember,
} from '@/types/identity'

// ─── Platform Identity Types ────────────────────────────────────────

export const adminIdentityTypesApi = {
  async list(): Promise<IdentityType[]> {
    const res = await apiClient.get<DataResponse<IdentityType[]>>('/admin/identity-types')
    return res.data.data
  },

  async create(data: {
    name: string
    slug: string
    description: string
    is_default?: boolean
    allow_self_apply: boolean
    require_approval: boolean
    default_permissions: string[]
  }): Promise<IdentityType> {
    const res = await apiClient.post<DataResponse<IdentityType>>('/admin/identity-types', data)
    return res.data.data
  },

  async update(id: string, data: {
    name?: string
    description?: string
    is_default?: boolean
    allow_self_apply?: boolean
    require_approval?: boolean
    default_permissions?: string[]
  }): Promise<IdentityType> {
    const res = await apiClient.patch<DataResponse<IdentityType>>(`/admin/identity-types/${id}`, data)
    return res.data.data
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/admin/identity-types/${id}`)
  },
}

// ─── Scopes ─────────────────────────────────────────────────────────

export const adminScopesApi = {
  async list(): Promise<Scope[]> {
    const res = await apiClient.get<DataResponse<Scope[]>>('/admin/authz/scopes')
    return res.data.data
  },

  async get(id: string): Promise<Scope> {
    const res = await apiClient.get<DataResponse<Scope>>(`/admin/authz/scopes/${id}`)
    return res.data.data
  },

  async create(data: {
    name: string
    slug: string
    type: 'organization' | 'project'
    description: string
    parent_id: string
    admin_account_id?: string
  }): Promise<Scope> {
    const res = await apiClient.post<DataResponse<Scope>>('/admin/authz/scopes', data)
    return res.data.data
  },

  async update(id: string, data: {
    name?: string
    description?: string
  }): Promise<Scope> {
    const res = await apiClient.patch<DataResponse<Scope>>(`/admin/authz/scopes/${id}`, data)
    return res.data.data
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`/admin/authz/scopes/${id}`)
  },

  // Scope Identity Types
  async listIdentityTypes(scopeId: string): Promise<ScopeIdentityType[]> {
    const res = await apiClient.get<DataResponse<ScopeIdentityType[]>>(
      `/admin/scopes/${scopeId}/identity-types`,
    )
    return res.data.data
  },

  async createIdentityType(scopeId: string, data: {
    name: string
    slug: string
    description: string
    allow_self_apply: boolean
    require_approval: boolean
    permissions: string[]
  }): Promise<ScopeIdentityType> {
    const res = await apiClient.post<DataResponse<ScopeIdentityType>>(
      `/admin/scopes/${scopeId}/identity-types`,
      data,
    )
    return res.data.data
  },

  async updateIdentityType(scopeId: string, id: string, data: {
    name?: string
    description?: string
    allow_self_apply?: boolean
    require_approval?: boolean
    permissions?: string[]
  }): Promise<ScopeIdentityType> {
    const res = await apiClient.patch<DataResponse<ScopeIdentityType>>(
      `/admin/scopes/${scopeId}/identity-types/${id}`,
      data,
    )
    return res.data.data
  },

  async removeIdentityType(scopeId: string, id: string): Promise<void> {
    await apiClient.delete(`/admin/scopes/${scopeId}/identity-types/${id}`)
  },

  async customizePermissions(scopeId: string, id: string, permissions: string[]): Promise<void> {
    await apiClient.put(
      `/admin/scopes/${scopeId}/identity-types/${id}/permissions`,
      { permissions },
    )
  },

  async resetPermissions(scopeId: string, id: string): Promise<void> {
    await apiClient.delete(`/admin/scopes/${scopeId}/identity-types/${id}/permissions`)
  },

  // Members
  async listMembers(scopeId: string): Promise<ScopeMember[]> {
    const res = await apiClient.get<DataResponse<ScopeMember[]>>(
      `/admin/authz/scopes/${scopeId}/members`,
    )
    return res.data.data
  },

  async removeMember(scopeId: string, accountId: string): Promise<void> {
    await apiClient.delete(`/admin/authz/scopes/${scopeId}/members/${accountId}`)
  },
}

// ─── Invites ────────────────────────────────────────────────────────

export const adminInvitesApi = {
  async list(scopeId: string): Promise<Invite[]> {
    const res = await apiClient.get<DataResponse<Invite[]>>(
      `/admin/scopes/${scopeId}/invites`,
    )
    return res.data.data
  },

  async create(scopeId: string, data: {
    identity_type_id: string
    max_uses?: number | null
    expires_in_days: number
  }): Promise<Invite> {
    const res = await apiClient.post<DataResponse<Invite>>(
      `/admin/scopes/${scopeId}/invites`,
      data,
    )
    return res.data.data
  },

  async revoke(id: string): Promise<void> {
    await apiClient.delete(`/admin/invites/${id}`)
  },
}

// ─── Applications ───────────────────────────────────────────────────

export const adminApplicationsApi = {
  async list(params?: {
    scope_id?: string
    status?: 'pending' | 'approved' | 'rejected'
  }): Promise<Application[]> {
    const res = await apiClient.get<DataResponse<Application[]>>('/admin/applications', { params })
    return res.data.data
  },

  async approve(id: string): Promise<void> {
    await apiClient.patch(`/admin/applications/${id}`, { action: 'approve' })
  },

  async reject(id: string): Promise<void> {
    await apiClient.patch(`/admin/applications/${id}`, { action: 'reject' })
  },
}
