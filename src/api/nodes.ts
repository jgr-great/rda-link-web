import { apiClient, mockDelay, IS_MOCK } from './client'
import type {
  OrganizationNode,
  NodeApplication,
  NodeEvent,
  NodeStats,
  NodeListRequest,
  ApplicationStatus,
  SuspendNodeRequest,
  ResumeNodeRequest,
  DeactivateNodeRequest,
  ApproveApplicationRequest,
  RejectApplicationRequest,
  SubmitApplicationRequest,
} from '@/types/node'
import type { PaginatedResponse } from '@/types'

// ============================================================================
// Mock Data Storage
// ============================================================================

const mockNodes: Map<string, OrganizationNode> = new Map()
const mockApplications: Map<string, NodeApplication> = new Map()
const mockEvents: Map<string, NodeEvent[]> = new Map()

// Initialize mock data
function initMockData() {
  if (mockNodes.size > 0) return

  const now = new Date()
  const oneDay = 24 * 60 * 60 * 1000

  // Sample nodes covering various statuses
  const sampleNodes: OrganizationNode[] = [
    {
      did: 'did:natp:node:law-alliance-shanghai',
      name: '上海律盟律师事务所',
      nameEn: 'Law Alliance Shanghai',
      role: 'ISSUER',
      status: 'ONLINE',
      subdomain: 'law-alliance-sh.nodes.rwa.com',
      vpnIp: '10.0.15.101',
      registrationNumber: '91310000MA1FL8XXXX',
      jurisdiction: '上海市',
      address: '上海市浦东新区陆家嘴金融中心88号',
      contact: {
        name: '张明',
        title: '技术总监',
        email: 'zhangming@law-alliance.com',
        phone: '13912345678',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'abc123', y: 'def456' },
        deploymentEnv: 'CLOUD',
        sidecarVersion: '1.2.0',
        auditAgentVersion: '1.1.0',
      },
      metrics: {
        vpnStatus: 'CONNECTED',
        sidecarStatus: 'HEALTHY',
        vaultStatus: 'HEALTHY',
        cpuUsage: 15.2,
        memoryUsage: 45.8,
        diskUsage: 32.1,
        activeConnections: 12,
      },
      createdAt: new Date(now.getTime() - 30 * oneDay).toISOString(),
      approvedAt: new Date(now.getTime() - 28 * oneDay).toISOString(),
      lastHeartbeat: new Date(now.getTime() - 30000).toISOString(),
    },
    {
      did: 'did:natp:node:accounting-beijing',
      name: '北京天信会计师事务所',
      nameEn: 'Tianxin Accounting Beijing',
      role: 'AUDITOR',
      status: 'ONLINE',
      subdomain: 'tianxin-bj.nodes.rwa.com',
      vpnIp: '10.0.15.102',
      registrationNumber: '91110000MA01XXXXXX',
      jurisdiction: '北京市',
      address: '北京市朝阳区建国门外大街1号',
      contact: {
        name: '李华',
        title: 'IT经理',
        email: 'lihua@tianxin.com',
        phone: '13887654321',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'xyz789', y: 'uvw012' },
        deploymentEnv: 'ON_PREMISE',
        sidecarVersion: '1.2.0',
        auditAgentVersion: '1.1.0',
      },
      metrics: {
        vpnStatus: 'CONNECTED',
        sidecarStatus: 'HEALTHY',
        vaultStatus: 'HEALTHY',
        cpuUsage: 22.5,
        memoryUsage: 55.3,
        diskUsage: 41.2,
        activeConnections: 8,
      },
      createdAt: new Date(now.getTime() - 60 * oneDay).toISOString(),
      approvedAt: new Date(now.getTime() - 58 * oneDay).toISOString(),
      lastHeartbeat: new Date(now.getTime() - 15000).toISOString(),
    },
    {
      did: 'did:natp:node:custody-shenzhen',
      name: '深圳安信托管服务有限公司',
      nameEn: 'Anxin Custody Shenzhen',
      role: 'CUSTODIAN',
      status: 'ONLINE',
      subdomain: 'anxin-sz.nodes.rwa.com',
      vpnIp: '10.0.15.103',
      registrationNumber: '91440300MA5XXXXXXX',
      jurisdiction: '广东省深圳市',
      address: '深圳市福田区深南大道6001号',
      contact: {
        name: '王芳',
        title: 'CTO',
        email: 'wangfang@anxin.com',
        phone: '13765432100',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'pqr345', y: 'stu678' },
        deploymentEnv: 'HYBRID',
        sidecarVersion: '1.2.0',
        auditAgentVersion: '1.1.0',
      },
      metrics: {
        vpnStatus: 'CONNECTED',
        sidecarStatus: 'HEALTHY',
        vaultStatus: 'HEALTHY',
        cpuUsage: 18.7,
        memoryUsage: 62.1,
        diskUsage: 55.8,
        activeConnections: 15,
      },
      createdAt: new Date(now.getTime() - 45 * oneDay).toISOString(),
      approvedAt: new Date(now.getTime() - 43 * oneDay).toISOString(),
      lastHeartbeat: new Date(now.getTime() - 20000).toISOString(),
    },
    {
      did: 'did:natp:node:fund-hangzhou',
      name: '杭州云资产管理有限公司',
      nameEn: 'Cloud Asset Hangzhou',
      role: 'ISSUER',
      status: 'SUSPENDED',
      subdomain: 'cloud-hz.nodes.rwa.com',
      vpnIp: '10.0.15.104',
      registrationNumber: '91330100MA2XXXXXXX',
      jurisdiction: '浙江省杭州市',
      address: '杭州市西湖区文三路999号',
      contact: {
        name: '陈刚',
        title: '技术部长',
        email: 'chengang@cloud-asset.com',
        phone: '13654321098',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'jkl901', y: 'mno234' },
        deploymentEnv: 'CLOUD',
        sidecarVersion: '1.1.0',
        auditAgentVersion: '1.0.0',
      },
      createdAt: new Date(now.getTime() - 90 * oneDay).toISOString(),
      approvedAt: new Date(now.getTime() - 88 * oneDay).toISOString(),
      lastHeartbeat: new Date(now.getTime() - 7 * oneDay).toISOString(),
    },
    {
      did: 'did:natp:node:trust-guangzhou',
      name: '广州信达信托有限公司',
      nameEn: 'Xinda Trust Guangzhou',
      role: 'CUSTODIAN',
      status: 'OFFLINE',
      subdomain: 'xinda-gz.nodes.rwa.com',
      vpnIp: '10.0.15.105',
      registrationNumber: '91440100MA5XXXXXXX',
      jurisdiction: '广东省广州市',
      address: '广州市天河区珠江新城华强路3号',
      contact: {
        name: '刘伟',
        title: '运维经理',
        email: 'liuwei@xinda.com',
        phone: '13543210987',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'ghi567', y: 'jkl890' },
        deploymentEnv: 'ON_PREMISE',
        sidecarVersion: '1.2.0',
        auditAgentVersion: '1.1.0',
      },
      createdAt: new Date(now.getTime() - 120 * oneDay).toISOString(),
      approvedAt: new Date(now.getTime() - 118 * oneDay).toISOString(),
      lastHeartbeat: new Date(now.getTime() - 3 * oneDay).toISOString(),
    },
    {
      did: 'did:natp:node:audit-chengdu',
      name: '成都中正审计事务所',
      nameEn: 'Zhongzheng Audit Chengdu',
      role: 'AUDITOR',
      status: 'DEACTIVATED',
      subdomain: 'zhongzheng-cd.nodes.rwa.com',
      vpnIp: '10.0.15.106',
      registrationNumber: '91510100MA6XXXXXXX',
      jurisdiction: '四川省成都市',
      address: '成都市武侯区天府大道北段1号',
      contact: {
        name: '赵丽',
        title: '技术总监',
        email: 'zhaoli@zhongzheng.com',
        phone: '13432109876',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'abc111', y: 'def222' },
        deploymentEnv: 'CLOUD',
      },
      createdAt: new Date(now.getTime() - 180 * oneDay).toISOString(),
      approvedAt: new Date(now.getTime() - 178 * oneDay).toISOString(),
    },
  ]

  sampleNodes.forEach(node => {
    mockNodes.set(node.did, node)
    // Generate events for each node
    mockEvents.set(node.did, generateNodeEvents(node))
  })

  // Sample applications
  const sampleApplications: NodeApplication[] = [
    {
      id: 'app-001',
      applicant: {
        legalName: '南京金融科技有限公司',
        legalNameEn: 'Nanjing FinTech Co., Ltd.',
        registrationNumber: '91320100MA1XXXXXXX',
        jurisdiction: '江苏省南京市',
        address: '南京市玄武区中山路100号',
      },
      contact: {
        name: '周强',
        title: '技术副总裁',
        email: 'zhouqiang@nj-fintech.com',
        phone: '13321098765',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'new123', y: 'new456' },
        preferredAlias: 'nj-fintech',
        expectedRole: 'ISSUER',
        deploymentEnv: 'CLOUD',
      },
      kybDocuments: [
        { type: 'BUSINESS_LICENSE', fileHash: '0xabc123', fileName: '营业执照.pdf', uploadedAt: new Date(now.getTime() - 5 * oneDay).toISOString() },
        { type: 'LEGAL_OPINION', fileHash: '0xdef456', fileName: '法律意见书.pdf', uploadedAt: new Date(now.getTime() - 5 * oneDay).toISOString() },
        { type: 'ID_CARD', fileHash: '0xghi789', fileName: '法人身份证.pdf', uploadedAt: new Date(now.getTime() - 5 * oneDay).toISOString() },
      ],
      votes: [
        { voter: 'did:natp:main:east-1', voterName: '主节点-华东', approve: true, comment: '材料齐全，符合入网条件', votedAt: new Date(now.getTime() - 3 * oneDay).toISOString() },
      ],
      status: 'VOTING',
      submittedAt: new Date(now.getTime() - 5 * oneDay).toISOString(),
    },
    {
      id: 'app-002',
      applicant: {
        legalName: '武汉资产评估有限公司',
        legalNameEn: 'Wuhan Asset Valuation Co., Ltd.',
        registrationNumber: '91420100MA4XXXXXXX',
        jurisdiction: '湖北省武汉市',
        address: '武汉市江汉区建设大道568号',
      },
      contact: {
        name: '孙明',
        title: 'CIO',
        email: 'sunming@wh-valuation.com',
        phone: '13210987654',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'new789', y: 'new012' },
        preferredAlias: 'wh-valuation',
        expectedRole: 'AUDITOR',
        deploymentEnv: 'ON_PREMISE',
      },
      kybDocuments: [
        { type: 'BUSINESS_LICENSE', fileHash: '0xjkl012', fileName: '营业执照.pdf', uploadedAt: new Date(now.getTime() - 2 * oneDay).toISOString() },
        { type: 'LEGAL_OPINION', fileHash: '0xmno345', fileName: '法律意见书.pdf', uploadedAt: new Date(now.getTime() - 2 * oneDay).toISOString() },
      ],
      votes: [],
      status: 'PENDING',
      submittedAt: new Date(now.getTime() - 2 * oneDay).toISOString(),
    },
    {
      id: 'app-003',
      applicant: {
        legalName: '西安数字资产公司',
        legalNameEn: 'Xi\'an Digital Assets Co.',
        registrationNumber: '91610100MA7XXXXXXX',
        jurisdiction: '陕西省西安市',
        address: '西安市雁塔区高新路1号',
      },
      contact: {
        name: '吴刚',
        title: '技术经理',
        email: 'wugang@xa-digital.com',
        phone: '13109876543',
      },
      technical: {
        publicKey: { kty: 'EC', crv: 'secp256k1', x: 'new345', y: 'new678' },
        preferredAlias: 'xa-digital',
        expectedRole: 'CUSTODIAN',
        deploymentEnv: 'HYBRID',
      },
      kybDocuments: [
        { type: 'BUSINESS_LICENSE', fileHash: '0xpqr678', fileName: '营业执照.pdf', uploadedAt: new Date(now.getTime() - 10 * oneDay).toISOString() },
        { type: 'LEGAL_OPINION', fileHash: '0xstu901', fileName: '法律意见书.pdf', uploadedAt: new Date(now.getTime() - 10 * oneDay).toISOString() },
        { type: 'ID_CARD', fileHash: '0xvwx234', fileName: '法人身份证.pdf', uploadedAt: new Date(now.getTime() - 10 * oneDay).toISOString() },
        { type: 'QUALIFICATION', fileHash: '0xyza567', fileName: '资质证书.pdf', uploadedAt: new Date(now.getTime() - 10 * oneDay).toISOString() },
      ],
      votes: [
        { voter: 'did:natp:main:east-1', voterName: '主节点-华东', approve: true, votedAt: new Date(now.getTime() - 8 * oneDay).toISOString() },
        { voter: 'did:natp:main:north-1', voterName: '主节点-华北', approve: true, votedAt: new Date(now.getTime() - 7 * oneDay).toISOString() },
        { voter: 'did:natp:main:south-1', voterName: '主节点-华南', approve: true, votedAt: new Date(now.getTime() - 6 * oneDay).toISOString() },
      ],
      status: 'APPROVED',
      submittedAt: new Date(now.getTime() - 10 * oneDay).toISOString(),
      decidedAt: new Date(now.getTime() - 6 * oneDay).toISOString(),
    },
  ]

  sampleApplications.forEach(app => {
    mockApplications.set(app.id, app)
  })
}

function generateNodeEvents(node: OrganizationNode): NodeEvent[] {
  const events: NodeEvent[] = []
  const baseTime = new Date(node.createdAt).getTime()
  const oneHour = 60 * 60 * 1000

  events.push({
    id: `evt-${node.did}-1`,
    nodeDid: node.did,
    type: 'APPLY',
    description: '提交入网申请',
    createdAt: new Date(baseTime).toISOString(),
  })

  if (node.approvedAt) {
    events.push({
      id: `evt-${node.did}-2`,
      nodeDid: node.did,
      type: 'APPROVE',
      description: '审核通过',
      operator: 'did:natp:main:east-1',
      operatorName: '主节点-华东',
      createdAt: new Date(baseTime + 24 * oneHour).toISOString(),
    })

    events.push({
      id: `evt-${node.did}-3`,
      nodeDid: node.did,
      type: 'CONFIG',
      description: '配置下发',
      createdAt: new Date(baseTime + 25 * oneHour).toISOString(),
    })

    events.push({
      id: `evt-${node.did}-4`,
      nodeDid: node.did,
      type: 'ONLINE',
      description: '节点上线',
      createdAt: new Date(baseTime + 48 * oneHour).toISOString(),
    })
  }

  if (node.status === 'SUSPENDED') {
    events.push({
      id: `evt-${node.did}-5`,
      nodeDid: node.did,
      type: 'SUSPEND',
      description: '暂停服务 - KYB 材料待更新',
      operator: 'did:natp:main:north-1',
      operatorName: '主节点-华北',
      createdAt: new Date(Date.now() - 7 * 24 * oneHour).toISOString(),
    })
  }

  if (node.status === 'DEACTIVATED') {
    events.push({
      id: `evt-${node.did}-5`,
      nodeDid: node.did,
      type: 'DEACTIVATE',
      description: '强制退网 - 长期离线',
      operator: 'did:natp:main:east-1',
      operatorName: '主节点-华东',
      createdAt: new Date(Date.now() - 30 * 24 * oneHour).toISOString(),
    })
  }

  return events.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

// ============================================================================
// Nodes API
// ============================================================================

export const nodesApi = {
  /**
   * 获取节点统计
   */
  async getStats(): Promise<NodeStats> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockData()

      const nodes = Array.from(mockNodes.values())
      return {
        total: nodes.length,
        online: nodes.filter(n => n.status === 'ONLINE').length,
        offline: nodes.filter(n => n.status === 'OFFLINE').length,
        pending: nodes.filter(n => n.status === 'PENDING').length,
        suspended: nodes.filter(n => n.status === 'SUSPENDED').length,
        deactivated: nodes.filter(n => n.status === 'DEACTIVATED').length,
      }
    }

    const res = await apiClient.get('/nodes/stats')
    return res.data.data
  },

  /**
   * 获取节点列表
   */
  async list(params?: NodeListRequest): Promise<PaginatedResponse<OrganizationNode>> {
    if (IS_MOCK) {
      await mockDelay(500)
      initMockData()

      let nodes = Array.from(mockNodes.values())

      // Filter by status
      if (params?.status && params.status.length > 0) {
        nodes = nodes.filter(n => params.status!.includes(n.status))
      }

      // Filter by role
      if (params?.role && params.role.length > 0) {
        nodes = nodes.filter(n => params.role!.includes(n.role))
      }

      // Search
      if (params?.search) {
        const search = params.search.toLowerCase()
        nodes = nodes.filter(n =>
          n.name.toLowerCase().includes(search) ||
          n.did.toLowerCase().includes(search)
        )
      }

      // Sort
      const sortBy = params?.sortBy || 'approvedAt'
      const sortOrder = params?.sortOrder || 'desc'
      nodes.sort((a, b) => {
        let aVal: string | number = ''
        let bVal: string | number = ''

        if (sortBy === 'name') {
          aVal = a.name
          bVal = b.name
        } else if (sortBy === 'approvedAt') {
          aVal = a.approvedAt || a.createdAt
          bVal = b.approvedAt || b.createdAt
        } else if (sortBy === 'lastHeartbeat') {
          aVal = a.lastHeartbeat || ''
          bVal = b.lastHeartbeat || ''
        }

        if (sortOrder === 'asc') {
          return aVal < bVal ? -1 : aVal > bVal ? 1 : 0
        } else {
          return aVal > bVal ? -1 : aVal < bVal ? 1 : 0
        }
      })

      // Pagination
      const page = params?.page || 1
      const pageSize = params?.pageSize || 20
      const offset = (page - 1) * pageSize
      const paginatedNodes = nodes.slice(offset, offset + pageSize)

      return {
        data: paginatedNodes,
        pagination: {
          total: nodes.length,
          limit: pageSize,
          offset,
          hasMore: offset + pageSize < nodes.length,
        },
      }
    }

    const res = await apiClient.get('/nodes', { params })
    return res.data.data
  },

  /**
   * 获取节点详情
   */
  async getDetail(did: string): Promise<OrganizationNode> {
    if (IS_MOCK) {
      await mockDelay(400)
      initMockData()

      const node = mockNodes.get(did)
      if (!node) {
        throw { code: 'NODE_NOT_FOUND', message: '节点不存在' }
      }
      return node
    }

    const res = await apiClient.get(`/nodes/${encodeURIComponent(did)}`)
    return res.data.data
  },

  /**
   * 获取节点事件日志
   */
  async getEvents(did: string): Promise<NodeEvent[]> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockData()

      return mockEvents.get(did) || []
    }

    const res = await apiClient.get(`/nodes/${encodeURIComponent(did)}/events`)
    return res.data.data
  },

  /**
   * 暂停节点
   */
  async suspend(did: string, data: SuspendNodeRequest): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(1000)
      initMockData()

      const node = mockNodes.get(did)
      if (!node) {
        throw { code: 'NODE_NOT_FOUND', message: '节点不存在' }
      }
      if (node.status !== 'ONLINE') {
        throw { code: 'INVALID_STATUS', message: '只有在线节点可以暂停' }
      }

      node.status = 'SUSPENDED'
      delete node.metrics

      const events = mockEvents.get(did) || []
      events.unshift({
        id: `evt-${did}-${Date.now()}`,
        nodeDid: did,
        type: 'SUSPEND',
        description: `暂停服务 - ${data.reason}`,
        operator: 'did:natp:main:east-1',
        operatorName: '当前用户',
        createdAt: new Date().toISOString(),
      })

      return
    }

    await apiClient.post(`/nodes/${encodeURIComponent(did)}/suspend`, data)
  },

  /**
   * 恢复节点
   */
  async resume(did: string, data: ResumeNodeRequest): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(1000)
      initMockData()

      const node = mockNodes.get(did)
      if (!node) {
        throw { code: 'NODE_NOT_FOUND', message: '节点不存在' }
      }
      if (node.status !== 'SUSPENDED') {
        throw { code: 'INVALID_STATUS', message: '只有已暂停节点可以恢复' }
      }

      node.status = 'ONLINE'
      node.metrics = {
        vpnStatus: 'CONNECTED',
        sidecarStatus: 'HEALTHY',
        vaultStatus: 'HEALTHY',
        cpuUsage: Math.random() * 30,
        memoryUsage: Math.random() * 50 + 20,
        diskUsage: Math.random() * 40 + 20,
        activeConnections: Math.floor(Math.random() * 20),
      }
      node.lastHeartbeat = new Date().toISOString()

      const events = mockEvents.get(did) || []
      events.unshift({
        id: `evt-${did}-${Date.now()}`,
        nodeDid: did,
        type: 'RESUME',
        description: '恢复服务',
        operator: 'did:natp:main:east-1',
        operatorName: '当前用户',
        createdAt: new Date().toISOString(),
      })

      return
    }

    await apiClient.post(`/nodes/${encodeURIComponent(did)}/resume`, data)
  },

  /**
   * 强制退网
   */
  async deactivate(did: string, data: DeactivateNodeRequest): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(1500)
      initMockData()

      const node = mockNodes.get(did)
      if (!node) {
        throw { code: 'NODE_NOT_FOUND', message: '节点不存在' }
      }
      if (node.status === 'DEACTIVATED') {
        throw { code: 'INVALID_STATUS', message: '节点已退网' }
      }

      node.status = 'DEACTIVATED'
      delete node.metrics

      const events = mockEvents.get(did) || []
      events.unshift({
        id: `evt-${did}-${Date.now()}`,
        nodeDid: did,
        type: 'DEACTIVATE',
        description: `强制退网 - ${data.details}`,
        operator: 'did:natp:main:east-1',
        operatorName: '当前用户',
        createdAt: new Date().toISOString(),
        metadata: { reason: data.reason },
      })

      return
    }

    await apiClient.post(`/nodes/${encodeURIComponent(did)}/deactivate`, data)
  },

  /**
   * 检查节点别名是否可用
   */
  async checkAliasAvailable(alias: string): Promise<{ available: boolean; suggestion?: string }> {
    if (IS_MOCK) {
      await mockDelay(200)
      initMockData()

      const lower = alias.trim().toLowerCase()
      if (!lower || lower.length < 3) {
        return { available: false, suggestion: `${lower || 'node'}-001` }
      }

      const usedByNodes = Array.from(mockNodes.values()).some(
        n => n.subdomain?.toLowerCase().startsWith(lower + '.') || n.did?.toLowerCase().endsWith(':' + lower)
      )
      const usedByApps = Array.from(mockApplications.values()).some(
        a => a.technical.preferredAlias?.toLowerCase() === lower
      )
      if (usedByNodes || usedByApps) {
        let suggestion = lower + '-001'
        for (let i = 1; i <= 99; i++) {
          const candidate = `${lower}-${String(i).padStart(2, '0')}`
          const taken = Array.from(mockNodes.values()).some(n => n.did?.toLowerCase().endsWith(':' + candidate)) ||
            Array.from(mockApplications.values()).some(a => a.technical.preferredAlias?.toLowerCase() === candidate)
          if (!taken) {
            suggestion = candidate
            break
          }
        }
        return { available: false, suggestion }
      }
      return { available: true }
    }

    const res = await apiClient.get('/nodes/check-alias', { params: { alias } })
    return res.data.data
  },

  /**
   * 提交入网申请
   */
  async submitApplication(data: SubmitApplicationRequest): Promise<{ applicationId: string; status: ApplicationStatus }> {
    if (IS_MOCK) {
      await mockDelay(800)
      initMockData()

      const applicationId = `app-${Date.now()}`
      const now = new Date().toISOString()
      const newApp: NodeApplication = {
        id: applicationId,
        applicant: data.applicant,
        contact: data.contact,
        technical: {
          publicKey: data.technical.publicKey,
          preferredAlias: data.technical.preferredAlias,
          expectedRole: data.technical.expectedRole,
          deploymentEnv: data.technical.deploymentEnv,
        },
        kybDocuments: data.documents.map(d => ({
          type: d.type,
          fileHash: d.fileHash,
          fileName: d.fileName,
          uploadedAt: now,
        })),
        votes: [],
        status: 'PENDING',
        submittedAt: now,
      }
      mockApplications.set(applicationId, newApp)
      return { applicationId, status: 'PENDING' }
    }

    const res = await apiClient.post('/nodes/applications', data)
    return res.data.data
  },

  /**
   * 获取入网申请列表
   */
  async listApplications(status?: ApplicationStatus): Promise<NodeApplication[]> {
    if (IS_MOCK) {
      await mockDelay(400)
      initMockData()

      let apps = Array.from(mockApplications.values())
      if (status) {
        apps = apps.filter(a => a.status === status)
      }
      return apps.sort((a, b) =>
        new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      )
    }

    const res = await apiClient.get('/nodes/applications', { params: { status } })
    return res.data.data
  },

  /**
   * 获取入网申请详情
   */
  async getApplication(id: string): Promise<NodeApplication> {
    if (IS_MOCK) {
      await mockDelay(300)
      initMockData()

      const app = mockApplications.get(id)
      if (!app) {
        throw { code: 'APPLICATION_NOT_FOUND', message: '申请不存在' }
      }
      return app
    }

    const res = await apiClient.get(`/nodes/applications/${id}`)
    return res.data.data
  },

  /**
   * 通过入网申请
   */
  async approveApplication(id: string, data: ApproveApplicationRequest): Promise<{ thresholdReached: boolean }> {
    if (IS_MOCK) {
      await mockDelay(1000)
      initMockData()

      const app = mockApplications.get(id)
      if (!app) {
        throw { code: 'APPLICATION_NOT_FOUND', message: '申请不存在' }
      }
      if (app.status !== 'PENDING' && app.status !== 'VOTING') {
        throw { code: 'INVALID_STATUS', message: '申请状态不允许投票' }
      }

      // Add vote
      app.votes.push({
        voter: 'did:natp:main:current',
        voterName: '当前用户',
        approve: true,
        comment: data.comment,
        votedAt: new Date().toISOString(),
      })

      if (app.status === 'PENDING') {
        app.status = 'VOTING'
      }

      // Check threshold (3 votes needed)
      const approvals = app.votes.filter(v => v.approve).length
      if (approvals >= 3) {
        app.status = 'APPROVED'
        app.decidedAt = new Date().toISOString()

        // Create node
        const newNode: OrganizationNode = {
          did: `did:natp:node:${app.technical.preferredAlias}`,
          name: app.applicant.legalName,
          nameEn: app.applicant.legalNameEn,
          role: app.technical.expectedRole,
          status: 'APPROVED',
          subdomain: `${app.technical.preferredAlias}.nodes.rwa.com`,
          vpnIp: `10.0.15.${100 + mockNodes.size}`,
          registrationNumber: app.applicant.registrationNumber,
          jurisdiction: app.applicant.jurisdiction,
          address: app.applicant.address,
          contact: app.contact,
          technical: {
            publicKey: app.technical.publicKey,
            deploymentEnv: app.technical.deploymentEnv,
          },
          createdAt: app.submittedAt,
          approvedAt: new Date().toISOString(),
        }
        mockNodes.set(newNode.did, newNode)
        mockEvents.set(newNode.did, generateNodeEvents(newNode))

        return { thresholdReached: true }
      }

      return { thresholdReached: false }
    }

    const res = await apiClient.post(`/nodes/applications/${id}/approve`, data)
    return res.data.data
  },

  /**
   * 拒绝入网申请
   */
  async rejectApplication(id: string, data: RejectApplicationRequest): Promise<void> {
    if (IS_MOCK) {
      await mockDelay(1000)
      initMockData()

      const app = mockApplications.get(id)
      if (!app) {
        throw { code: 'APPLICATION_NOT_FOUND', message: '申请不存在' }
      }
      if (app.status !== 'PENDING' && app.status !== 'VOTING') {
        throw { code: 'INVALID_STATUS', message: '申请状态不允许拒绝' }
      }

      app.status = 'REJECTED'
      app.decidedAt = new Date().toISOString()
      app.rejectionReason = data.reason

      return
    }

    await apiClient.post(`/nodes/applications/${id}/reject`, data)
  },
}
