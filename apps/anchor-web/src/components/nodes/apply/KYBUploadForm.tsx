import type { KYBDocumentType } from '@/types/node'
import { KYB_DOCUMENT_CONFIG } from '@/constants/nodes'
import { FileUploader } from '../FileUploader'

interface DocValue {
  fileHash: string
  fileName: string
  uploadedAt: string
}

interface KYBUploadFormProps {
  documents: {
    businessLicense: DocValue | null
    legalOpinion: DocValue | null
    idCard: DocValue | null
    qualification: DocValue | null
  }
  onChange: (documents: KYBUploadFormProps['documents']) => void
  errors: Record<string, string>
  className?: string
}

const DOC_KEYS: { key: keyof KYBUploadFormProps['documents']; type: KYBDocumentType }[] = [
  { key: 'businessLicense', type: 'BUSINESS_LICENSE' },
  { key: 'legalOpinion', type: 'LEGAL_OPINION' },
  { key: 'idCard', type: 'ID_CARD' },
  { key: 'qualification', type: 'QUALIFICATION' },
]

export function KYBUploadForm({ documents, onChange, errors, className = '' }: KYBUploadFormProps) {
  return (
    <div className={`space-y-6 ${className}`}>
      <p className="text-sm text-slate-600">
        请上传以下材料（支持 PDF、JPG、PNG，单文件不超过 10MB）
      </p>
      {DOC_KEYS.map(({ key, type }) => {
        const config = KYB_DOCUMENT_CONFIG[type]
        return (
          <div key={key}>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              {config.label} {config.required && <span className="text-red-500">* (必需)</span>}
            </label>
            <FileUploader
              type={type}
              value={documents[key]}
              onChange={doc => onChange({ ...documents, [key]: doc })}
              onClear={() => onChange({ ...documents, [key]: null })}
            />
            {errors[key] && <p className="text-sm text-red-600 mt-1">{errors[key]}</p>}
          </div>
        )
      })}
    </div>
  )
}
