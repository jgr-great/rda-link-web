const STEPS = [
  { key: 1, label: '基本信息' },
  { key: 2, label: '联系人' },
  { key: 3, label: '技术配置' },
  { key: 4, label: 'KYB材料' },
  { key: 5, label: '确认提交' },
]

interface ApplyStepIndicatorProps {
  currentStep: number
  className?: string
}

export function ApplyStepIndicator({ currentStep, className = '' }: ApplyStepIndicatorProps) {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      {STEPS.map((step, index) => {
        const isActive = step.key === currentStep
        const isCompleted = step.key < currentStep
        return (
          <div key={step.key} className="flex flex-1 items-center">
            <div className="flex flex-col items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  isCompleted
                    ? 'bg-green-500 text-white'
                    : isActive
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-500'
                }`}
              >
                {isCompleted ? '✓' : step.key}
              </div>
              <span
                className={`mt-2 text-xs font-medium ${
                  isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
            {index < STEPS.length - 1 && (
              <div
                className={`flex-1 h-0.5 mx-1 transition-colors ${
                  isCompleted ? 'bg-green-500' : 'bg-slate-200'
                }`}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
