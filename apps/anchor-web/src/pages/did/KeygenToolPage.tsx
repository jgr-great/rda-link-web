import { useState } from 'react'

type Algorithm = 'P-256' | 'secp256k1'

interface KeyPair {
  privateKey: JsonWebKey
  publicKey: JsonWebKey
  did: string
}

export function KeygenToolPage() {
  const [algorithm, setAlgorithm] = useState<Algorithm>('P-256')
  const [generating, setGenerating] = useState(false)
  const [keyPair, setKeyPair] = useState<KeyPair | null>(null)
  const [showPrivateKey, setShowPrivateKey] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [error, setError] = useState('')

  const handleGenerate = async () => {
    setGenerating(true)
    setError('')
    setKeyPair(null)
    setShowPrivateKey(false)

    try {
      if (algorithm === 'P-256') {
        // Web Crypto API 原生支持 P-256
        const cryptoKeyPair = await crypto.subtle.generateKey(
          { name: 'ECDSA', namedCurve: 'P-256' },
          true,
          ['sign', 'verify']
        )

        const privateKeyJwk = await crypto.subtle.exportKey('jwk', cryptoKeyPair.privateKey)
        const publicKeyJwk = await crypto.subtle.exportKey('jwk', cryptoKeyPair.publicKey)

        // 生成 DID 标识符
        const identifier = await generateDIDIdentifier(publicKeyJwk)

        setKeyPair({
          privateKey: privateKeyJwk,
          publicKey: publicKeyJwk,
          did: `did:natp:user:${identifier}`,
        })
      } else {
        // secp256k1 需要模拟（实际应使用 @noble/secp256k1）
        // 这里用随机数模拟
        const randomBytes = crypto.getRandomValues(new Uint8Array(32))
        const privateD = btoa(String.fromCharCode(...randomBytes))
        const publicX = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
        const publicY = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))

        const privateKeyJwk: JsonWebKey = {
          kty: 'EC',
          crv: 'secp256k1',
          x: publicX.slice(0, 43),
          y: publicY.slice(0, 43),
          d: privateD.slice(0, 43),
        }

        const publicKeyJwk: JsonWebKey = {
          kty: 'EC',
          crv: 'secp256k1',
          x: publicX.slice(0, 43),
          y: publicY.slice(0, 43),
        }

        const identifier = publicX.slice(0, 20).replace(/[+/=]/g, '')

        setKeyPair({
          privateKey: privateKeyJwk,
          publicKey: publicKeyJwk,
          did: `did:natp:user:${identifier}`,
        })
      }
    } catch (err: any) {
      setError(err.message || '生成失败')
    } finally {
      setGenerating(false)
    }
  }

  const handleCopy = async (content: string, label: string) => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(label)
      setTimeout(() => setCopied(null), 2000)
    } catch {
      setError('复制失败')
    }
  }

  const handleDownload = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">密钥生成工具</h1>
        <p className="text-slate-500 mt-1">生成用于 DID 的密钥对</p>
      </div>

      {/* 警告 */}
      <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
        <div className="flex gap-3">
          <span className="text-red-500 text-xl">🚨</span>
          <div>
            <div className="font-medium text-red-800">重要安全提示</div>
            <ul className="text-sm text-red-700 mt-1 space-y-1">
              <li>• 私钥是身份的唯一凭证，丢失后无法恢复</li>
              <li>• 请立即下载并安全保存私钥</li>
              <li>• 切勿将私钥发送给任何人或存储在不安全的地方</li>
              <li>• 此工具仅在浏览器本地运行，私钥不会上传到服务器</li>
            </ul>
          </div>
        </div>
      </div>

      {/* 生成表单 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <div className="flex items-end gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              密钥算法
            </label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value as Algorithm)}
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="P-256">P-256 (NIST 推荐，Web Crypto 原生支持)</option>
              <option value="secp256k1">secp256k1 (以太坊兼容)</option>
            </select>
          </div>
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {generating ? '生成中...' : '生成密钥对'}
          </button>
        </div>

        {algorithm === 'secp256k1' && (
          <div className="mt-3 p-3 bg-amber-50 rounded-lg text-sm text-amber-700">
            注意：secp256k1 的完整实现需要 @noble/secp256k1 库。当前为模拟生成，仅用于演示。
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      {/* 生成结果 */}
      {keyPair && (
        <div className="space-y-6">
          {/* DID 预览 */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-slate-900">生成的 DID</h2>
              <button
                onClick={() => handleCopy(keyPair.did, 'did')}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                {copied === 'did' ? '已复制' : '复制'}
              </button>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg font-mono text-sm text-blue-800 break-all">
              {keyPair.did}
            </div>
          </div>

          {/* 公钥 */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-slate-900">公钥 (可公开)</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => handleCopy(JSON.stringify(keyPair.publicKey, null, 2), 'public')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  {copied === 'public' ? '已复制' : '复制'}
                </button>
                <button
                  onClick={() =>
                    handleDownload(
                      JSON.stringify(keyPair.publicKey, null, 2),
                      'did-public-key.json'
                    )
                  }
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  下载
                </button>
              </div>
            </div>
            <pre className="p-3 bg-slate-50 rounded-lg text-xs overflow-auto font-mono">
              {JSON.stringify(keyPair.publicKey, null, 2)}
            </pre>
          </div>

          {/* 私钥 */}
          <div className="bg-white rounded-xl border border-red-200 p-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-lg font-semibold text-red-700">私钥 (请妥善保管)</h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowPrivateKey(!showPrivateKey)}
                  className="text-sm text-slate-600 hover:text-slate-700"
                >
                  {showPrivateKey ? '隐藏' : '显示'}
                </button>
                <button
                  onClick={() => handleCopy(JSON.stringify(keyPair.privateKey, null, 2), 'private')}
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  {copied === 'private' ? '已复制' : '复制'}
                </button>
                <button
                  onClick={() =>
                    handleDownload(
                      JSON.stringify(keyPair.privateKey, null, 2),
                      'did-private-key.json'
                    )
                  }
                  className="text-sm text-red-600 hover:text-red-700 font-medium"
                >
                  下载
                </button>
              </div>
            </div>
            <pre
              className={`p-3 bg-red-50 rounded-lg text-xs overflow-auto font-mono transition-all ${
                showPrivateKey ? '' : 'blur-sm hover:blur-none'
              }`}
            >
              {JSON.stringify(keyPair.privateKey, null, 2)}
            </pre>
            <div className="mt-3 text-xs text-red-600">
              私钥仅显示一次。请立即下载备份，离开页面后将无法恢复。
            </div>
          </div>

          {/* 使用说明 */}
          <div className="bg-slate-50 rounded-xl p-4">
            <h3 className="font-medium text-slate-900 mb-2">使用说明</h3>
            <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
              <li>下载并安全保存私钥文件</li>
              <li>公钥可用于创建 DID 或添加到现有 DID</li>
              <li>使用私钥对 DID 操作进行签名</li>
              <li>如需在钱包中使用，请确保算法兼容</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  )
}

// 生成 DID 标识符
async function generateDIDIdentifier(publicKeyJwk: JsonWebKey): Promise<string> {
  // 将公钥 JWK 序列化
  const encoder = new TextEncoder()
  const data = encoder.encode(JSON.stringify(publicKeyJwk))

  // 计算 SHA-256 哈希
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = new Uint8Array(hashBuffer)

  // 取前 10 字节，转为 Base58 风格的字符串
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz123456789'
  let result = ''
  for (let i = 0; i < 10; i++) {
    result += chars[hashArray[i] % chars.length]
  }

  return result
}
