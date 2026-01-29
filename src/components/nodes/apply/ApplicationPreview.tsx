import type { NodeRole, DeploymentEnv } from '@/types/node'
import { NODE_ROLE_CONFIG, DEPLOYMENT_ENV_CONFIG } from '@/constants/nodes'

interface DocValue {
  fileHash: string
  fileName: string
  uploadedAt: string
}

interface FormData {
  legalName: string
  legalNameEn: string
  registrationNumber: string
  jurisdiction: string
  address: string
  expectedRole: NodeRole | null
  contactName: string
  contactTitle: string
  contactEmail: string
  contactPhone: string
  preferredAlias: string
  deploymentEnv: DeploymentEnv | null
  documents: {
    businessLicense: DocValue | null
    legalOpinion: DocValue | null
    idCard: DocValue | null
    qualification: DocValue | null
  }
  agreedToTerms: boolean
}

interface ApplicationPreviewProps {
  formData: FormData
  onEditStep: (step: number) => void
  onAgreedToTermsChange: (checked: boolean) => void
  onSubmit: () => void
  submitting: boolean
  submitError: string | null
  className?: string
}

export function ApplicationPreview({
  formData,
  onEditStep,
  onAgreedToTermsChange,
  onSubmit,
  submitting,
  submitError,
  className = '',
}: ApplicationPreviewProps) {
  return (
    <div className={`space-y-6 ${className}`}>
      <p className="text-slate-600">请确认以下信息无误后提交申请</p>

      <section className="border border-slate-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-medium text-slate-900">基本信息</h3>
          <button type="button" onClick={() => onEditStep(1)} className="text-sm text-blue-600 hover:text-blue-700">
            编辑
          </button>
        </div>
        <dl className="text-sm space-y-1 text-slate-700">
          <div><dt className="inline font-medium">机构名称:</dt> <dd className="inline">{formData.legalName}</dd></div>
          <div><dt className="inline font-medium">英文名称:</dt> <dd className="inline">{formData.legalNameEn || '-'}</dd></div>
          <div><dt className="inline font-medium">注册号:</dt> <dd className="inline">{formData.registrationNumber}</dd></div>
          <div><dt className="inline font-medium">注册地:</dt> <dd className="inline">{formData.jurisdiction}</dd></div>
          <div><dt className="inline font-medium">地址:</dt> <dd className="inline">{formData.address}</dd></div>
          <div><dt className="inline font-medium">申请角色:</dt> <dd className="inline">
            {formData.expectedRole ? NODE_ROLE_CONFIG[formData.expectedRole].label : '-'}
          </dd></div>
        </dl>
      </section>

      <section className="border border-slate-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-medium text-slate-900">联系人信息</h3>
          <button type="button" onClick={() => onEditStep(2)} className="text-sm text-blue-600 hover:text-blue-700">
            编辑
          </button>
        </div>
        <dl className="text-sm space-y-1 text-slate-700">
          <div><dt className="inline font-medium">联系人:</dt> <dd className="inline">{formData.contactName}</dd></div>
          <div><dt className="inline font-medium">职位:</dt> <dd className="inline">{formData.contactTitle}</dd></div>
          <div><dt className="inline font-medium">邮箱:</dt> <dd className="inline">{formData.contactEmail}</dd></div>
          <div><dt className="inline font-medium">电话:</dt> <dd className="inline">{formData.contactPhone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}</dd></div>
        </dl>
      </section>

      <section className="border border-slate-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-medium text-slate-900">技术配置</h3>
          <button type="button" onClick={() => onEditStep(3)} className="text-sm text-blue-600 hover:text-blue-700">
            编辑
          </button>
        </div>
        <dl className="text-sm space-y-1 text-slate-700">
          <div><dt className="inline font-medium">节点别名:</dt> <dd className="inline">{formData.preferredAlias}</dd></div>
          <div><dt className="inline font-medium">部署环境:</dt> <dd className="inline">
            {formData.deploymentEnv ? DEPLOYMENT_ENV_CONFIG[formData.deploymentEnv].label : '-'}
          </dd></div>
        </dl>
      </section>

      <section className="border border-slate-200 rounded-lg p-4">
        <div className="flex justify-between items-center mb-3">
          <h3 className="font-medium text-slate-900">KYB 材料</h3>
          <button type="button" onClick={() => onEditStep(4)} className="text-sm text-blue-600 hover:text-blue-700">
            编辑
          </button>
        </div>
        <ul className="text-sm space-y-1 text-slate-700">
          <li>{formData.documents.businessLicense ? `✅ ${formData.documents.businessLicense.fileName}` : '⏳ 营业执照 - 未上传'}</li>
          <li>{formData.documents.legalOpinion ? `✅ ${formData.documents.legalOpinion.fileName}` : '⏳ 法律意见书 - 未上传'}</li>
          <li>{formData.documents.idCard ? `✅ ${formData.documents.idCard.fileName}` : '⏳ 法人身份证 - 未上传'}</li>
          <li>{formData.documents.qualification ? `✅ ${formData.documents.qualification.fileName}` : '资质证书 (可选)'}</li>
        </ul>
      </section>

      <label className="flex items-start gap-3 p-3 border border-slate-200 rounded-lg cursor-pointer">
        <input
          type="checkbox"
          checked={formData.agreedToTerms}
          onChange={e => onAgreedToTermsChange(e.target.checked)}
          className="mt-0.5"
        />
        <span className="text-sm text-slate-700">我已阅读并同意《入网协议》和《服务条款》</span>
      </label>

      {submitError && <p className="text-sm text-red-600">{submitError}</p>}

      <div className="flex justify-between pt-4">
        <button
          type="button"
          onClick={() => onEditStep(4)}
          className="px-4 py-2 text-slate-600 hover:text-slate-800 text-sm"
        >
          上一步
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitting || !formData.agreedToTerms}
          className="px-6 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {submitting && (
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          )}
          提交申请
        </button>
      </div>
    </div>
  )
}
