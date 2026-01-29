import { apiClient, mockDelay, IS_MOCK } from './client'
import type { 
  DIDRegisterRequest,
  DIDRegisterResponse,
  DIDListRequest,
  DIDUpdateRequest,
  DIDDeactivateRequest,
  DIDHistoryItem,
  ApiResponse,
  PaginatedResponse,
} from './types'
import type { DIDDocument, DIDListItem, DIDResolutionResult, DIDCapability } from '@/types'
import { mockDIDList, mockDIDDocuments } from '@/services/mock/data'
import { INITIAL_CAPABILITIES } from '@/constants'

// ============================================================================
// Mock 存储
// ============================================================================

const createdDIDs: Map<string, { item: DIDListItem; doc: DIDDocument }> = new Map()

// ============================================================================
// DID API
// ============================================================================

export const didApi = {
  /**
   * 注册新 DID
   */
  async register(data: DIDRegisterRequest): Promise<DIDRegisterResponse> {
    if (IS_MOCK) {
      await mockDelay(1500)
      
      // 生成标识符
      // 钱包派生模式下 publicKeyJwk 为空对象，后端会从签名恢复公钥
      // Mock 模式使用随机 UUID 模拟
      const identifier = data.publicKeyJwk.x?.slice(0, 16) 
        || crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      const did = `did:natp:${data.namespace}:${identifier}`
      
      // 模拟后端从签名恢复的公钥
      const recoveredPublicKeyJwk: JsonWebKey = data.publicKeyJwk.x 
        ? data.publicKeyJwk 
        : {
            kty: 'EC',
            crv: 'secp256k1',
            x: btoa(identifier), // 模拟 base64url 编码的 x 坐标
            y: btoa(identifier.split('').reverse().join('')), // 模拟 y 坐标
          }
      
      // 创建 DID Document
      const didDocument: DIDDocument = {
        '@context': ['https://www.w3.org/ns/did/v1', 'https://natp.io/ns/v1'],
        id: did,
        controller: [did],
        verificationMethod: [
          {
            id: `${did}#key-1`,
            type: 'EcdsaSecp256k1VerificationKey2019',
            controller: did,
            publicKeyJwk: recoveredPublicKeyJwk,
          },
        ],
        authentication: [`${did}#key-1`],
        service: data.services,
        natp: {
          role: data.natp?.role || 'INVESTOR',
          registeredAt: new Date().toISOString(),
          jurisdictions: data.natp?.jurisdictions,
          capabilities: data.natp?.capabilities || INITIAL_CAPABILITIES,
        },
      }
      
      // 存储
      const listItem: DIDListItem = {
        did,
        namespace: data.namespace,
        identifier,
        role: didDocument.natp!.role,
        status: 'active',
        capabilities: didDocument.natp!.capabilities as DIDCapability[],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      createdDIDs.set(did, { item: listItem, doc: didDocument })
      
      return {
        did,
        document: didDocument,
      }
    }
    
    const res = await apiClient.post<ApiResponse<DIDRegisterResponse>>('/did/register', data)
    return res.data.data
  },

  /**
   * 获取 DID 列表
   */
  async list(params?: DIDListRequest): Promise<PaginatedResponse<DIDListItem>> {
    if (IS_MOCK) {
      await mockDelay(300)
      
      let items = [...mockDIDList, ...Array.from(createdDIDs.values()).map((v) => v.item)]
      
      // 筛选
      if (params?.namespace) {
        items = items.filter((d) => d.namespace === params.namespace)
      }
      if (params?.status) {
        items = items.filter((d) => d.status === params.status)
      }
      if (params?.role) {
        items = items.filter((d) => d.role === params.role)
      }
      if (params?.search) {
        const search = params.search.toLowerCase()
        items = items.filter((d) => d.did.toLowerCase().includes(search))
      }
      
      // 分页
      const offset = params?.offset || 0
      const limit = params?.limit || 20
      const paged = items.slice(offset, offset + limit)
      
      return {
        data: paged,
        pagination: {
          total: items.length,
          limit,
          offset,
          hasMore: offset + limit < items.length,
        },
      }
    }
    
    const res = await apiClient.get<ApiResponse<PaginatedResponse<DIDListItem>>>('/did', { params })
    return res.data.data
  },

  /**
   * 解析 DID
   * @param did - DID to resolve
   * @param options - Resolution options (noCache, versionId, versionTime)
   */
  async resolve(
    did: string, 
    options?: { noCache?: boolean; versionId?: string; versionTime?: string }
  ): Promise<DIDResolutionResult> {
    if (IS_MOCK) {
      await mockDelay(options?.noCache ? 800 : 300)
      
      const startTime = Date.now()
      
      // 查找 DID Document
      let doc = mockDIDDocuments[did]
      if (!doc) {
        const created = createdDIDs.get(did)
        if (created) {
          doc = created.doc
        }
      }
      
      const duration = Date.now() - startTime
      
      if (!doc) {
        return {
          didDocument: null,
          didResolutionMetadata: {
            retrieved: new Date().toISOString(),
            duration,
            cached: false,
            error: 'notFound',
            errorMessage: `DID ${did} not found`,
          },
          didDocumentMetadata: {
            created: '',
            updated: '',
            versionId: '',
            deactivated: false,
          },
        }
      }
      
      return {
        didDocument: doc,
        didResolutionMetadata: {
          contentType: 'application/did+ld+json',
          retrieved: new Date().toISOString(),
          duration,
          cached: !options?.noCache,
        },
        didDocumentMetadata: {
          created: doc.natp?.registeredAt || new Date().toISOString(),
          updated: new Date().toISOString(),
          versionId: '1',
          deactivated: false,
        },
      }
    }
    
    const res = await apiClient.get<ApiResponse<DIDResolutionResult>>(
      `/did/resolve/${encodeURIComponent(did)}`,
      { params: options }
    )
    return res.data.data
  },

  /**
   * 获取 DID 详情（简化版，返回列表项格式）
   */
  async getDetail(did: string): Promise<DIDListItem | null> {
    if (IS_MOCK) {
      await mockDelay(200)
      
      const item = mockDIDList.find((d) => d.did === did)
      if (item) return item
      
      const created = createdDIDs.get(did)
      if (created) return created.item
      
      return null
    }
    
    const res = await apiClient.get<ApiResponse<DIDListItem>>(`/did/${encodeURIComponent(did)}`)
    return res.data.data
  },

  /**
   * 更新 DID
   */
  async update(did: string, data: DIDUpdateRequest): Promise<DIDDocument> {
    if (IS_MOCK) {
      await mockDelay(1000)
      
      // 获取现有文档
      let doc = mockDIDDocuments[did]
      if (!doc) {
        const created = createdDIDs.get(did)
        if (created) {
          doc = created.doc
        }
      }
      
      if (!doc) {
        throw { code: 'NOT_FOUND', message: 'DID not found' }
      }
      
      // 应用更新
      const updatedDoc = { ...doc }
      
      // 添加密钥
      if (data.addKeys) {
        updatedDoc.verificationMethod = [...(updatedDoc.verificationMethod || []), ...data.addKeys]
      }
      
      // 移除密钥
      if (data.removeKeys) {
        updatedDoc.verificationMethod = (updatedDoc.verificationMethod || []).filter(
          (vm) => !data.removeKeys!.some((id) => vm.id.endsWith(id))
        )
      }
      
      // 添加服务
      if (data.addServices) {
        updatedDoc.service = [...(updatedDoc.service || []), ...data.addServices]
      }
      
      // 移除服务
      if (data.removeServices) {
        updatedDoc.service = (updatedDoc.service || []).filter(
          (s) => !data.removeServices!.some((id) => s.id.endsWith(id))
        )
      }
      
      // 更新 NATP
      if (data.updateNatp && updatedDoc.natp) {
        updatedDoc.natp = { ...updatedDoc.natp, ...data.updateNatp }
      }
      
      // 更新存储
      const created = createdDIDs.get(did)
      if (created) {
        created.doc = updatedDoc
        if (data.updateNatp?.capabilities) {
          created.item.capabilities = data.updateNatp.capabilities
        }
      }
      
      return updatedDoc
    }
    
    const res = await apiClient.patch<ApiResponse<DIDDocument>>(
      `/did/update/${encodeURIComponent(did)}`,
      data
    )
    return res.data.data
  },

  /**
   * 停用 DID
   */
  async deactivate(did: string, data: DIDDeactivateRequest): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(1000)
      
      // 更新状态
      const created = createdDIDs.get(did)
      if (created) {
        created.item.status = 'deactivated'
      }
      
      console.log('[Mock] DID deactivated:', did, data.reason)
      return
    }
    
    await apiClient.delete(`/did/deactivate/${encodeURIComponent(did)}`, { data })
  },

  /**
   * 获取 DID 历史
   */
  async getHistory(did: string): Promise<DIDHistoryItem[]> {
    if (IS_MOCK) {
      await mockDelay(300)
      
      // 生成模拟历史
      const created = createdDIDs.get(did)
      const doc = mockDIDDocuments[did] || created?.doc
      
      if (!doc) {
        return []
      }
      
      return [
        {
          versionId: '1',
          timestamp: doc.natp?.registeredAt || new Date().toISOString(),
          action: 'create',
          changes: ['Initial DID creation'],
          txHash: '0x' + Math.random().toString(16).slice(2),
        },
      ]
    }
    
    const res = await apiClient.get<ApiResponse<DIDHistoryItem[]>>(
      `/did/${encodeURIComponent(did)}/history`
    )
    return res.data.data
  },
}
