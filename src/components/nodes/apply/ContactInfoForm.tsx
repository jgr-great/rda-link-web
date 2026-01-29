interface ContactInfoFormProps {
  data: {
    contactName: string
    contactTitle: string
    contactEmail: string
    contactPhone: string
  }
  onChange: (data: ContactInfoFormProps['data']) => void
  errors: Record<string, string>
  className?: string
}

export function ContactInfoForm({ data, onChange, errors, className = '' }: ContactInfoFormProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          联系人姓名 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.contactName}
          onChange={e => onChange({ ...data, contactName: e.target.value })}
          placeholder="请输入联系人姓名"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.contactName && <p className="text-sm text-red-600 mt-1">{errors.contactName}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          职位 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.contactTitle}
          onChange={e => onChange({ ...data, contactTitle: e.target.value })}
          placeholder="如：技术总监"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.contactTitle && <p className="text-sm text-red-600 mt-1">{errors.contactTitle}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          邮箱 <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          value={data.contactEmail}
          onChange={e => onChange({ ...data, contactEmail: e.target.value })}
          placeholder="example@company.com"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.contactEmail && <p className="text-sm text-red-600 mt-1">{errors.contactEmail}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          手机号码 <span className="text-red-500">*</span>
        </label>
        <input
          type="tel"
          value={data.contactPhone}
          onChange={e => onChange({ ...data, contactPhone: e.target.value })}
          placeholder="13912345678"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        {errors.contactPhone && <p className="text-sm text-red-600 mt-1">{errors.contactPhone}</p>}
      </div>
    </div>
  )
}
