interface ApplicantInfoProps {
  applicant: {
    legalName: string
    legalNameEn?: string
    registrationNumber: string
    jurisdiction: string
    address: string
  }
  className?: string
}

export function ApplicantInfo({ applicant, className = '' }: ApplicantInfoProps) {
  return (
    <dl className={`grid grid-cols-2 gap-4 text-sm ${className}`}>
      <div>
        <dt className="text-slate-500 mb-0.5">法定名称</dt>
        <dd className="text-slate-900 font-medium">{applicant.legalName}</dd>
      </div>
      <div>
        <dt className="text-slate-500 mb-0.5">英文名称</dt>
        <dd className="text-slate-900">{applicant.legalNameEn || '-'}</dd>
      </div>
      <div>
        <dt className="text-slate-500 mb-0.5">注册编号</dt>
        <dd className="text-slate-900 font-mono text-xs">{applicant.registrationNumber}</dd>
      </div>
      <div>
        <dt className="text-slate-500 mb-0.5">法律管辖</dt>
        <dd className="text-slate-900">{applicant.jurisdiction}</dd>
      </div>
      <div className="col-span-2">
        <dt className="text-slate-500 mb-0.5">地址</dt>
        <dd className="text-slate-900">{applicant.address}</dd>
      </div>
    </dl>
  )
}
