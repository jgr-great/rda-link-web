import type {
  OrganizationNode,
  NodeApplication,
  NodeEvent,
} from '@/types/node'

// ─── Mock Data Storage ────────────────────────────────────────────────────

export const mockNodes: Map<string, OrganizationNode> = new Map()
export const mockApplications: Map<string, NodeApplication> = new Map()
export const mockEvents: Map<string, NodeEvent[]> = new Map()

// ─── Init ──────────────────────────────────────────────────────────────────

export function initMockNodesData() {
  if (mockNodes.size > 0) return

  const now = new Date()
  const oneDay = 24 * 60 * 60 * 1000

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
    mockEvents.set(node.did, generateNodeEvents(node))
  })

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

export function generateNodeEvents(node: OrganizationNode): NodeEvent[] {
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
