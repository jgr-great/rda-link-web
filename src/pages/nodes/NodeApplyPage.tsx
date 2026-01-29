import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount, useSignMessage } from 'wagmi'
import type { NodeRole, DeploymentEnv, KYBDocumentType } from '@/types/node'
import { nodesApi } from '@/api/nodes'
import { buildNodeApplicationMessage } from '@/lib/signing'
import { parseSigningError } from '@/lib/errors'
import { ApplyStepIndicator } from '@/components/nodes'
import {
  BasicInfoForm,
  ContactInfoForm,
  TechnicalConfigForm,
  KYBUploadForm,
  ApplicationPreview,
} from '@/components/nodes/apply'
import { Card, Modal } from '@/components/ui'

const DRAFT_KEY = 'node_application_draft'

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

const initialFormData: FormData = {
  legalName: '',
  legalNameEn: '',
  registrationNumber: '',
  jurisdiction: '',
  address: '',
  expectedRole: null,
  contactName: '',
  contactTitle: '',
  contactEmail: '',
  contactPhone: '',
  preferredAlias: '',
  deploymentEnv: null,
  documents: {
    businessLicense: null,
    legalOpinion: null,
    idCard: null,
    qualification: null,
  },
  agreedToTerms: false,
}

function validateStep1(data: FormData): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!data.legalName.trim()) errors.legalName = '请输入机构法定名称'
  else if (data.legalName.length < 2 || data.legalName.length > 100) errors.legalName = '机构名称 2-100 字符'
  if (data.legalNameEn && data.legalNameEn.length > 200) errors.legalNameEn = '英文名称过长'
  if (!data.registrationNumber.trim()) errors.registrationNumber = '请输入统一社会信用代码'
  else if (!/^\d{18}$/.test(data.registrationNumber.replace(/\s/g, ''))) errors.registrationNumber = '请输入有效的18位统一社会信用代码'
  if (!data.jurisdiction) errors.jurisdiction = '请选择注册管辖区'
  if (!data.address.trim()) errors.address = '请输入详细地址'
  else if (data.address.length < 5 || data.address.length > 200) errors.address = '详细地址 5-200 字符'
  if (!data.expectedRole) errors.expectedRole = '请选择申请角色'
  return errors
}

function validateStep2(data: FormData): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!data.contactName.trim()) errors.contactName = '请输入联系人姓名'
  else if (data.contactName.length < 2 || data.contactName.length > 50) errors.contactName = '联系人姓名 2-50 字符'
  if (!data.contactTitle.trim()) errors.contactTitle = '请输入职位'
  else if (data.contactTitle.length < 2 || data.contactTitle.length > 50) errors.contactTitle = '职位 2-50 字符'
  if (!data.contactEmail.trim()) errors.contactEmail = '请输入邮箱'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.contactEmail)) errors.contactEmail = '请输入有效的邮箱地址'
  if (!data.contactPhone.trim()) errors.contactPhone = '请输入手机号码'
  else if (!/^1[3-9]\d{9}$/.test(data.contactPhone.replace(/\s/g, ''))) errors.contactPhone = '请输入有效的手机号码'
  return errors
}

function validateStep3(data: FormData): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!data.preferredAlias.trim()) errors.preferredAlias = '请输入节点别名'
  else if (!/^[a-z0-9][a-z0-9-]{2,29}$/.test(data.preferredAlias)) errors.preferredAlias = '别名格式不正确（3-30字符，小写字母/数字/连字符）'
  if (!data.deploymentEnv) errors.deploymentEnv = '请选择部署环境'
  return errors
}

function validateStep4(data: FormData): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!data.documents.businessLicense) errors.businessLicense = '请上传营业执照'
  if (!data.documents.legalOpinion) errors.legalOpinion = '请上传法律意见书'
  if (!data.documents.idCard) errors.idCard = '请上传法人身份证'
  return errors
}

export function NodeApplyPage() {
  const navigate = useNavigate()
  const { address } = useAccount()
  const signMessage = useSignMessage()

  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<FormData>(initialFormData)
  const [stepErrors, setStepErrors] = useState<Record<string, Record<string, string>>>({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [successId, setSuccessId] = useState<string | null>(null)
  const [draftModal, setDraftModal] = useState<'none' | 'restore'>('none')

  const loadDraft = useCallback(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as { formData: FormData; currentStep: number; savedAt: string }
      if (parsed.formData && typeof parsed.currentStep === 'number') {
        setFormData(parsed.formData)
        setCurrentStep(parsed.currentStep)
        setDraftModal('restore')
      }
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    loadDraft()
  }, [loadDraft])

  const saveDraft = useCallback(() => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          formData,
          currentStep,
          savedAt: new Date().toISOString(),
        })
      )
    } catch {
      // ignore
    }
  }, [formData, currentStep])

  useEffect(() => {
    if (currentStep >= 1 && currentStep <= 5 && !successId) {
      saveDraft()
    }
  }, [formData, currentStep, successId, saveDraft])

  const clearDraft = useCallback(() => {
    localStorage.removeItem(DRAFT_KEY)
  }, [])

  const goNext = () => {
    if (currentStep === 1) {
      const err = validateStep1(formData)
      setStepErrors(s => ({ ...s, 1: err }))
      if (Object.keys(err).length > 0) return
    }
    if (currentStep === 2) {
      const err = validateStep2(formData)
      setStepErrors(s => ({ ...s, 2: err }))
      if (Object.keys(err).length > 0) return
    }
    if (currentStep === 3) {
      const err = validateStep3(formData)
      setStepErrors(s => ({ ...s, 3: err }))
      if (Object.keys(err).length > 0) return
    }
    if (currentStep === 4) {
      const err = validateStep4(formData)
      setStepErrors(s => ({ ...s, 4: err }))
      if (Object.keys(err).length > 0) return
    }
    setCurrentStep(s => Math.min(5, s + 1))
  }

  const handleSubmit = async () => {
    const err4 = validateStep4(formData)
    if (Object.keys(err4).length > 0) {
      setStepErrors(s => ({ ...s, 4: err4 }))
      setCurrentStep(4)
      return
    }
    if (!formData.agreedToTerms) return
    if (!address) {
      setSubmitError('请先连接钱包')
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      const { message, timestamp } = buildNodeApplicationMessage({
        legalName: formData.legalName,
        registrationNumber: formData.registrationNumber,
        role: formData.expectedRole!,
        alias: formData.preferredAlias,
      })
      const signature = await signMessage.mutateAsync({ message })

      const documents: { type: KYBDocumentType; fileHash: string; fileName: string }[] = []
      if (formData.documents.businessLicense)
        documents.push({ type: 'BUSINESS_LICENSE', fileHash: formData.documents.businessLicense.fileHash, fileName: formData.documents.businessLicense.fileName })
      if (formData.documents.legalOpinion)
        documents.push({ type: 'LEGAL_OPINION', fileHash: formData.documents.legalOpinion.fileHash, fileName: formData.documents.legalOpinion.fileName })
      if (formData.documents.idCard)
        documents.push({ type: 'ID_CARD', fileHash: formData.documents.idCard.fileHash, fileName: formData.documents.idCard.fileName })
      if (formData.documents.qualification)
        documents.push({ type: 'QUALIFICATION', fileHash: formData.documents.qualification.fileHash, fileName: formData.documents.qualification.fileName })

      const result = await nodesApi.submitApplication({
        applicant: {
          legalName: formData.legalName,
          legalNameEn: formData.legalNameEn || undefined,
          registrationNumber: formData.registrationNumber,
          jurisdiction: formData.jurisdiction,
          address: formData.address,
        },
        contact: {
          name: formData.contactName,
          title: formData.contactTitle,
          email: formData.contactEmail,
          phone: formData.contactPhone,
        },
        technical: {
          preferredAlias: formData.preferredAlias,
          expectedRole: formData.expectedRole!,
          deploymentEnv: formData.deploymentEnv!,
          publicKey: { kty: 'EC', crv: 'secp256k1' } as JsonWebKey,
        },
        documents,
        signature: typeof signature === 'string' ? signature : (signature as { signature?: string })?.signature ?? '',
        signedAt: timestamp,
      })
      clearDraft()
      setSuccessId(result.applicationId)
    } catch (err: unknown) {
      setSubmitError(parseSigningError(err))
    } finally {
      setSubmitting(false)
    }
  }

  if (successId) {
    return (
      <div className="max-w-lg mx-auto text-center py-12">
        <div className="text-5xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">申请提交成功！</h1>
        <p className="text-slate-600 mb-4">您的入网申请已提交，请等待联盟审核</p>
        <p className="text-sm text-slate-500 mb-1">申请编号: {successId}</p>
        <p className="text-sm text-slate-500 mb-4">预计审核时间: 3-7 个工作日</p>
        <p className="text-sm text-slate-500 mb-6">审核结果将通过邮件通知您<br />联系邮箱: {formData.contactEmail}</p>
        <button
          onClick={() => navigate(`/nodes/applications/${successId}`)}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          查看申请状态
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">节点入网申请</h1>
      <p className="text-slate-500 text-sm mb-6">填写机构信息、联系人、技术配置并上传 KYB 材料后提交</p>

      <ApplyStepIndicator currentStep={currentStep} className="mb-8" />

      <Card padding="lg">
        {currentStep === 1 && (
          <>
            <h2 className="font-medium text-slate-900 mb-4">基本信息 · 步骤 1/5</h2>
            <BasicInfoForm
              data={{
                legalName: formData.legalName,
                legalNameEn: formData.legalNameEn,
                registrationNumber: formData.registrationNumber,
                jurisdiction: formData.jurisdiction,
                address: formData.address,
                expectedRole: formData.expectedRole,
              }}
              onChange={d => setFormData(f => ({ ...f, ...d }))}
              errors={stepErrors[1] || {}}
            />
            <div className="flex justify-end mt-6">
              <button onClick={goNext} className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                下一步
              </button>
            </div>
          </>
        )}
        {currentStep === 2 && (
          <>
            <h2 className="font-medium text-slate-900 mb-4">联系人信息 · 步骤 2/5</h2>
            <ContactInfoForm
              data={{
                contactName: formData.contactName,
                contactTitle: formData.contactTitle,
                contactEmail: formData.contactEmail,
                contactPhone: formData.contactPhone,
              }}
              onChange={d => setFormData(f => ({ ...f, ...d }))}
              errors={stepErrors[2] || {}}
            />
            <div className="flex justify-between mt-6">
              <button onClick={() => setCurrentStep(1)} className="px-4 py-2 text-slate-600 hover:text-slate-800 text-sm">上一步</button>
              <button onClick={goNext} className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">下一步</button>
            </div>
          </>
        )}
        {currentStep === 3 && (
          <>
            <h2 className="font-medium text-slate-900 mb-4">技术配置 · 步骤 3/5</h2>
            <TechnicalConfigForm
              data={{
                preferredAlias: formData.preferredAlias,
                deploymentEnv: formData.deploymentEnv,
              }}
              onChange={d => setFormData(f => ({ ...f, ...d }))}
              errors={stepErrors[3] || {}}
            />
            <div className="flex justify-between mt-6">
              <button onClick={() => setCurrentStep(2)} className="px-4 py-2 text-slate-600 hover:text-slate-800 text-sm">上一步</button>
              <button onClick={goNext} className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">下一步</button>
            </div>
          </>
        )}
        {currentStep === 4 && (
          <>
            <h2 className="font-medium text-slate-900 mb-4">KYB 材料 · 步骤 4/5</h2>
            <KYBUploadForm
              documents={formData.documents}
              onChange={d => setFormData(f => ({ ...f, documents: d }))}
              errors={stepErrors[4] || {}}
            />
            <div className="flex justify-between mt-6">
              <button onClick={() => setCurrentStep(3)} className="px-4 py-2 text-slate-600 hover:text-slate-800 text-sm">上一步</button>
              <button onClick={goNext} className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">下一步</button>
            </div>
          </>
        )}
        {currentStep === 5 && (
          <>
            <h2 className="font-medium text-slate-900 mb-4">确认提交 · 步骤 5/5</h2>
            <ApplicationPreview
              formData={formData}
              onEditStep={setCurrentStep}
              onAgreedToTermsChange={v => setFormData(f => ({ ...f, agreedToTerms: v }))}
              onSubmit={handleSubmit}
              submitting={submitting}
              submitError={submitError}
            />
          </>
        )}
      </Card>

      <Modal open={draftModal === 'restore'} onClose={() => setDraftModal('none')} title="发现未完成的申请">
        <div className="space-y-4">
          <p className="text-slate-600">您有一份未完成的入网申请草稿，是否继续填写？</p>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => { clearDraft(); setDraftModal('none'); setFormData(initialFormData); setCurrentStep(1); }}
              className="px-4 py-2 text-slate-600 hover:text-slate-800 text-sm"
            >
              放弃草稿
            </button>
            <button
              onClick={() => setDraftModal('none')}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
            >
              继续填写
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
