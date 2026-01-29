import { useState, useEffect } from 'react'
import type { DeploymentEnv } from '@/types/node'
import { DEPLOYMENT_ENV_CONFIG } from '@/constants/nodes'
import { nodesApi } from '@/api/nodes'
import { useAccount } from 'wagmi'

interface TechnicalConfigFormProps {
  data: {
    preferredAlias: string
    deploymentEnv: DeploymentEnv | null
  }
  onChange: (data: TechnicalConfigFormProps['data']) => void
  errors: Record<string, string>
  className?: string
}

export function TechnicalConfigForm({ data, onChange, errors, className = '' }: TechnicalConfigFormProps) {
  const { address } = useAccount()
  const [aliasCheck, setAliasCheck] = useState<{ available: boolean; suggestion?: string } | null>(null)
  const [checkingAlias, setCheckingAlias] = useState(false)

  useEffect(() => {
    if (!data.preferredAlias.trim() || data.preferredAlias.length < 3) {
      setAliasCheck(null)
      return
    }
    const timer = setTimeout(async () => {
      setCheckingAlias(true)
      try {
        const result = await nodesApi.checkAliasAvailable(data.preferredAlias)
        setAliasCheck(result)
      } catch {
        setAliasCheck(null)
      } finally {
        setCheckingAlias(false)
      }
    }, 400)
    return () => clearTimeout(timer)
  }, [data.preferredAlias])

  return (
    <div className={`space-y-4 ${className}`}>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          期望的节点别名 <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={data.preferredAlias}
          onChange={e => onChange({ ...data, preferredAlias: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
          placeholder="如：asset-sz"
          className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
        />
        <p className="text-xs text-slate-500 mt-1">
          将作为子域名使用: {data.preferredAlias ? `${data.preferredAlias}.nodes.rwa.com` : 'xxx.nodes.rwa.com'}
        </p>
        {checkingAlias && <p className="text-xs text-slate-500 mt-1">正在检查可用性...</p>}
        {aliasCheck && !aliasCheck.available && aliasCheck.suggestion && (
          <p className="text-sm text-amber-600 mt-1">别名已被占用，建议使用: {aliasCheck.suggestion}</p>
        )}
        {aliasCheck && aliasCheck.available && data.preferredAlias.length >= 3 && (
          <p className="text-sm text-green-600 mt-1">别名可用</p>
        )}
        {errors.preferredAlias && <p className="text-sm text-red-600 mt-1">{errors.preferredAlias}</p>}
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">
          部署环境 <span className="text-red-500">*</span>
        </label>
        <div className="space-y-2">
          {(Object.keys(DEPLOYMENT_ENV_CONFIG) as DeploymentEnv[]).map(env => (
            <label
              key={env}
              className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                data.deploymentEnv === env ? 'border-blue-300 bg-blue-50' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <input
                type="radio"
                name="deploymentEnv"
                value={env}
                checked={data.deploymentEnv === env}
                onChange={() => onChange({ ...data, deploymentEnv: env })}
                className="mt-0.5"
              />
              <div>
                <span className="font-medium text-slate-900">{DEPLOYMENT_ENV_CONFIG[env].label}</span>
                <span className="text-slate-500 text-sm ml-1">- {DEPLOYMENT_ENV_CONFIG[env].description}</span>
              </div>
            </label>
          ))}
        </div>
        {errors.deploymentEnv && <p className="text-sm text-red-600 mt-1">{errors.deploymentEnv}</p>}
      </div>

      <div className="bg-slate-50 rounded-lg p-4">
        <div className="text-sm font-medium text-slate-700 mb-2">公钥配置</div>
        <p className="text-sm text-slate-500 mb-2">公钥将从您连接的钱包自动派生</p>
        {address ? (
          <div className="text-sm text-slate-700 font-mono break-all">
            当前钱包: {address.slice(0, 10)}...{address.slice(-8)}
          </div>
        ) : (
          <p className="text-sm text-amber-600">请先连接钱包</p>
        )}
      </div>
    </div>
  )
}
