import type { NodeRole } from '@/types/node'
import { NODE_ROLE_CONFIG } from '@/constants/nodes'

interface BasicInfoFormProps {
  data: {
    legalName: string
    legalNameEn: string
    registrationNumber: string
    jurisdiction: string
    address: string
    expectedRole: NodeRole | null
  }
  onChange: (data: BasicInfoFormProps['data']) => void
  errors: Record<string, string>
  className?: string
}

const JURISDICTIONS = [
  '北京市', '上海市', '天津市', '重庆市', '广东省', '江苏省', '浙江省', '山东省', '福建省', '四川省',
  '湖北省', '湖南省', '河南省', '河北省', '陕西省', '辽宁省', '吉林省', '黑龙江省', '安徽省', '江西省',
  '云南省', '贵州省', '山西省', '海南省', '甘肃省', '青海省', '广西壮族自治区', '内蒙古自治区', '宁夏回族自治区', '新疆维吾尔自治区',
  '广东省深圳市', '广东省广州市', '浙江省杭州市', '江苏省南京市', '四川省成都市', '湖北省武汉市', '陕西省西安市',
]

export function BasicInfoForm({ data, onChange, errors, className = '' }: BasicInfoFormProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          机构法定名称 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.legalName}
          onChange={e => onChange({ ...data, legalName: e.target.value })}
          placeholder="请输入机构法定名称"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.legalName && <p className="text-sm text-red-600 mt-1">{errors.legalName}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">英文名称</label>
        <input
          type="text"
          value={data.legalNameEn}
          onChange={e => onChange({ ...data, legalNameEn: e.target.value })}
          placeholder="Shenzhen Asset Management Co., Ltd."
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.legalNameEn && <p className="text-sm text-red-600 mt-1">{errors.legalNameEn}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          统一社会信用代码 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.registrationNumber}
          onChange={e => onChange({ ...data, registrationNumber: e.target.value })}
          placeholder="18位统一社会信用代码"
          maxLength={18}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
        />
        {errors.registrationNumber && <p className="text-sm text-red-600 mt-1">{errors.registrationNumber}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          注册管辖区 <span className="text-red-500">*</span>
        </label>
        <select
          value={data.jurisdiction}
          onChange={e => onChange({ ...data, jurisdiction: e.target.value })}
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">请选择注册管辖区</option>
          {JURISDICTIONS.map(j => (
            <option key={j} value={j}>{j}</option>
          ))}
        </select>
        {errors.jurisdiction && <p className="text-sm text-red-600 mt-1">{errors.jurisdiction}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          详细地址 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.address}
          onChange={e => onChange({ ...data, address: e.target.value })}
          placeholder="请输入详细地址"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.address && <p className="text-sm text-red-600 mt-1">{errors.address}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          申请角色 <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {(Object.keys(NODE_ROLE_CONFIG) as NodeRole[]).map(role => (
            <label
              key={role}
              className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                data.expectedRole === role ? 'border-blue-300 bg-blue-50' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name="expectedRole"
                value={role}
                checked={data.expectedRole === role}
                onChange={() => onChange({ ...data, expectedRole: role })}
                className="mt-0.5"
              />
              <div>
                <span className="font-medium text-slate-900">{NODE_ROLE_CONFIG[role].label}</span>
                <span className="text-slate-500 text-sm ml-1">- {NODE_ROLE_CONFIG[role].description}</span>
              </div>
            </label>
          ))}
        </div>
        {errors.expectedRole && <p className="text-sm text-red-600 mt-1">{errors.expectedRole}</p>}
      </div>
    </div>
  )
}
