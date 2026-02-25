import { apiClient } from './client'
import type { DataResponse } from './types'
import type {
  IdentityType,
  Scope,
  Role,
  Permission,
  Invite,
  Application,
  ScopeMember,
  IdentityApplication,
} from '@/types/identity'

// ─── Platform Identity Types ────────────────────────────────────────

export const adminIdentityTypesApi = {
  async list(params?: { limit?: number; offset?: number }): Promise<{ items: IdentityType[]; total: number }> {
    const res = await apiClient.get<DataResponse<{ items: IdentityType[]; total: number }>>(
      '/admin/identity-types',
      { params },
    )
    return res.data.data
  },

  async get(id: string): Promise<IdentityType> {
    const res = await apiClient.get<DataResponse<IdentityType>>(`/admin/identity-types/${id}`)
    return res.data.data
  },

  async create(data: {
    id: string
    name: string
    description?: string
    is_default?: boolean
    allow_self_apply?: boolean
    require_approval?: boolean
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

// ─── Scope Roles (authz) ────────────────────────────────────────────

export const adminRolesApi = {
  async list(scopeId: string): Promise<Role[]> {
    const res = await apiClient.get<DataResponse<Role[]>>(
      `/admin/authz/scopes/${scopeId}/roles`,
    )
    return res.data.data
  },

  async create(scopeId: string, data: { name: string }): Promise<Role> {
    const res = await apiClient.post<DataResponse<Role>>(
      `/admin/authz/scopes/${scopeId}/roles`,
      data,
    )
    return res.data.data
  },

  async get(roleId: string): Promise<Role> {
    const res = await apiClient.get<DataResponse<Role>>(`/admin/authz/roles/${roleId}`)
    return res.data.data
  },

  async update(roleId: string, data: { name?: string }): Promise<Role> {
    const res = await apiClient.patch<DataResponse<Role>>(`/admin/authz/roles/${roleId}`, data)
    return res.data.data
  },

  async remove(roleId: string): Promise<void> {
    await apiClient.delete(`/admin/authz/roles/${roleId}`)
  },

  async getPermissions(roleId: string): Promise<Permission[]> {
    const res = await apiClient.get<DataResponse<Permission[]>>(
      `/admin/authz/roles/${roleId}/permissions`,
    )
    return res.data.data
  },

  async setPermissions(roleId: string, keys: string[]): Promise<void> {
    await apiClient.put(`/admin/authz/roles/${roleId}/permissions`, { keys })
  },
}

// ─── User-Role Bindings ─────────────────────────────────────────────

export const adminUserRolesApi = {
  async list(scopeId: string, userId: string): Promise<Role[]> {
    const res = await apiClient.get<DataResponse<Role[]>>(
      `/admin/authz/scopes/${scopeId}/users/${userId}/roles`,
    )
    return res.data.data
  },

  async assign(scopeId: string, userId: string, roleId: string): Promise<void> {
    await apiClient.post(`/admin/authz/scopes/${scopeId}/users/${userId}/roles`, {
      role_id: roleId,
    })
  },

  async remove(scopeId: string, userId: string, roleId: string): Promise<void> {
    await apiClient.delete(
      `/admin/authz/scopes/${scopeId}/users/${userId}/roles/${roleId}`,
    )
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
    role_id: string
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

// ─── Scope Role Applications ────────────────────────────────────────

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

// ─── Identity Applications (platform-level) ─────────────────────────

export const adminIdentityApplicationsApi = {
  async list(params?: {
    status?: 'PENDING' | 'APPROVED' | 'REJECTED'
    limit?: number
    offset?: number
  }): Promise<{ items: IdentityApplication[]; total: number }> {
    const res = await apiClient.get<DataResponse<{ items: IdentityApplication[]; total: number }>>(
      '/admin/identity-applications',
      { params },
    )
    return res.data.data
  },

  async get(id: string): Promise<IdentityApplication> {
    const res = await apiClient.get<DataResponse<IdentityApplication>>(
      `/admin/identity-applications/${id}`,
    )
    return res.data.data
  },

  async review(id: string, data: { action: 'approve' | 'reject'; comment?: string }): Promise<IdentityApplication> {
    const res = await apiClient.patch<DataResponse<IdentityApplication>>(
      `/admin/identity-applications/${id}`,
      data,
    )
    return res.data.data
  },
}
