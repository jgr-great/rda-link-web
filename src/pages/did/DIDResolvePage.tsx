import { useState } from "react";
import { Link } from "react-router-dom";
import { didApi } from "@/api";
import type { DIDResolutionResult } from "@/types";

export function DIDResolvePage() {
  const [inputDID, setInputDID] = useState("");
  const [skipCache, setSkipCache] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DIDResolutionResult | null>(null);
  const [error, setError] = useState("");

  const handleResolve = async (e: React.FormEvent) => {
    e.preventDefault();

    const did = inputDID.trim();
    if (!did) {
      setError("请输入 DID");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await didApi.resolve(did, { noCache: skipCache });
      setResult(res);

      if (res.didResolutionMetadata.error) {
        setError(res.didResolutionMetadata.errorMessage || "解析失败");
      }
    } catch (err: any) {
      setError(err.message || "解析失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">DID 解析</h1>
        <p className="text-slate-500 mt-1">输入任意 DID 查询其 DID Document</p>
      </div>

      {/* 解析表单 */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
        <form onSubmit={handleResolve} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              DID
            </label>
            <input
              type="text"
              value={inputDID}
              onChange={(e) => setInputDID(e.target.value)}
              placeholder="did:natp:user:xxx 或 did:natp:node:xxx"
              className="w-full px-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
            />
          </div>

          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={skipCache}
                onChange={(e) => setSkipCache(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-blue-600"
              />
              <span className="text-sm text-slate-600">
                跳过缓存（从链上获取最新数据）
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "解析中..." : "解析"}
          </button>
        </form>

        {/* 快速示例 */}
        <div className="mt-4 pt-4 border-t border-slate-100">
          <div className="text-xs text-slate-500 mb-2">快速示例：</div>
          <div className="flex flex-wrap gap-2">
            {[
              "did:natp:user:alice",
              "did:natp:node:law-firm-shanghai",
              "did:natp:main:east-1",
            ].map((did) => (
              <button
                key={did}
                onClick={() => setInputDID(did)}
                className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded hover:bg-slate-200 font-mono"
              >
                {did}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 text-red-700">
            <span>❌</span>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* 解析结果 */}
      {result && result.didDocument && (
        <div className="space-y-6">
          {/* 解析元数据 */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              解析元数据
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetadataItem
                label="解析时间"
                value={new Date(
                  result.didResolutionMetadata.retrieved,
                ).toLocaleString("zh-CN")}
              />
              <MetadataItem
                label="耗时"
                value={`${result.didResolutionMetadata.duration} ms`}
              />
              <MetadataItem
                label="来源"
                value={result.didResolutionMetadata.cached ? "缓存" : "链上"}
              />
              <MetadataItem
                label="内容类型"
                value={
                  result.didResolutionMetadata.contentType ||
                  "application/did+ld+json"
                }
              />
            </div>
          </div>

          {/* 文档元数据 */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">
              文档元数据
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <MetadataItem
                label="创建时间"
                value={
                  result.didDocumentMetadata.created
                    ? new Date(
                        result.didDocumentMetadata.created,
                      ).toLocaleString("zh-CN")
                    : "-"
                }
              />
              <MetadataItem
                label="更新时间"
                value={
                  result.didDocumentMetadata.updated
                    ? new Date(
                        result.didDocumentMetadata.updated,
                      ).toLocaleString("zh-CN")
                    : "-"
                }
              />
              <MetadataItem
                label="版本"
                value={result.didDocumentMetadata.versionId || "1"}
              />
              <MetadataItem
                label="状态"
                value={
                  result.didDocumentMetadata.deactivated ? "已停用" : "活跃"
                }
                valueClass={
                  result.didDocumentMetadata.deactivated
                    ? "text-red-600"
                    : "text-green-600"
                }
              />
            </div>
          </div>

          {/* DID Document 可视化 */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                DID Document
              </h2>
              <Link
                to={`/did/${encodeURIComponent(result.didDocument.id)}`}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                查看详情 →
              </Link>
            </div>

            {/* 基本信息 */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-slate-700 mb-2">
                基本信息
              </h3>
              <div className="space-y-2">
                <DocField label="ID" value={result.didDocument.id} mono />
                <DocField
                  label="Controller"
                  value={result.didDocument.controller?.join(", ") || "-"}
                  mono
                />
              </div>
            </div>

            {/* 验证方法 */}
            {result.didDocument.verificationMethod &&
              result.didDocument.verificationMethod.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-slate-700 mb-2">
                    验证方法
                  </h3>
                  <div className="space-y-2">
                    {result.didDocument.verificationMethod.map((vm) => (
                      <div key={vm.id} className="p-3 bg-slate-50 rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-sm text-slate-900">
                            {vm.id}
                          </span>
                          <span className="text-xs bg-slate-200 text-slate-600 px-2 py-0.5 rounded">
                            {vm.type}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* NATP 扩展 */}
            {result.didDocument.natp && (
              <div className="mb-6">
                <h3 className="text-sm font-medium text-slate-700 mb-2">
                  NATP 扩展
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <DocField label="角色" value={result.didDocument.natp.role} />
                  <DocField
                    label="注册时间"
                    value={
                      result.didDocument.natp.registeredAt
                        ? new Date(
                            result.didDocument.natp.registeredAt,
                          ).toLocaleString("zh-CN")
                        : "-"
                    }
                  />
                  {result.didDocument.natp.walletAddress && (
                    <DocField
                      label="钱包地址"
                      value={result.didDocument.natp.walletAddress}
                      mono
                    />
                  )}
                  {result.didDocument.natp.capabilities && (
                    <DocField
                      label="能力"
                      value={result.didDocument.natp.capabilities.join(", ")}
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 原始 JSON */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                原始 JSON
              </h2>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(
                    JSON.stringify(result.didDocument, null, 2),
                  );
                }}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                复制
              </button>
            </div>
            <pre className="p-4 bg-slate-50 rounded-lg text-xs overflow-auto max-h-96 font-mono">
              {JSON.stringify(result.didDocument, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}

function MetadataItem({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className={`text-sm font-medium ${valueClass || "text-slate-900"}`}>
        {value}
      </div>
    </div>
  );
}

function DocField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="p-2 bg-slate-50 rounded">
      <div className="text-xs text-slate-500">{label}</div>
      <div
        className={`text-sm text-slate-900 break-all ${mono ? "font-mono" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}
