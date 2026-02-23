import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import type { IssuerAssetManifest, ManifestEntry } from "@/types/asset";
import { assetsApi } from "@/api/assets";
import { LoadingSpinner, ErrorAlert, Card } from "@/components/ui";
import { PrerequisiteGuard } from "@/components/did/PrerequisiteGuard";
import { useHasCapability } from "@/stores/auth";

const ANCHOR_STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string; borderColor: string }> = {
  pending: {
    label: "待锚定",
    color: "text-yellow-800",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-300",
  },
  confirmed: {
    label: "已锚定",
    color: "text-green-800",
    bgColor: "bg-green-50",
    borderColor: "border-green-300",
  },
  failed: {
    label: "锚定失败",
    color: "text-red-800",
    bgColor: "bg-red-50",
    borderColor: "border-red-300",
  },
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

function getFileExtension(path: string): string {
  const parts = path.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
}

function getFileCategory(ext: string): string {
  if (["pdf", "doc", "docx"].includes(ext)) return "pdf";
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return "image";
  if (["xls", "xlsx", "csv"].includes(ext)) return "excel";
  return "other";
}

function FileIcon({ category }: { category: string }) {
  if (category === "pdf") {
    return (
      <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
      </svg>
    );
  }
  if (category === "image") {
    return (
      <svg className="w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
      </svg>
    );
  }
  if (category === "excel") {
    return (
      <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 text-slate-400" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
    </svg>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string | number; icon: React.ReactNode }) {
  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-slate-100 rounded-lg">{icon}</div>
        <div>
          <div className="text-2xl font-bold text-slate-900">{value}</div>
          <div className="text-sm text-slate-500">{label}</div>
        </div>
      </div>
    </div>
  );
}

export function IssuerManifestPage() {
  const { did } = useParams<{ did: string }>();
  const navigate = useNavigate();
  const hasAssetView = useHasCapability("ASSET_VIEW");

  const [manifest, setManifest] = useState<IssuerAssetManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"flat" | "grouped">("flat");

  const loadData = useCallback(async () => {
    if (!did) return;
    try {
      setLoading(true);
      setError(null);
      const res = await assetsApi.getManifestByIssuer(did);
      setManifest(res ?? null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [did]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // 计算统计信息
  const stats = useMemo(() => {
    if (!manifest) return null;
    const totalSize = manifest.entries.reduce((sum, e) => sum + e.size, 0);
    const fileTypes: Record<string, number> = {};
    manifest.entries.forEach((e) => {
      const ext = getFileExtension(e.path);
      const category = getFileCategory(ext);
      fileTypes[category] = (fileTypes[category] || 0) + 1;
    });
    return { totalSize, fileTypes };
  }, [manifest]);

  // 筛选条目
  const filteredEntries = useMemo(() => {
    if (!manifest) return [];
    if (!searchQuery.trim()) return manifest.entries;
    const q = searchQuery.toLowerCase();
    return manifest.entries.filter(
      (e) => e.path.toLowerCase().includes(q) || e.sha256.toLowerCase().includes(q)
    );
  }, [manifest, searchQuery]);

  // 按目录分组
  const groupedEntries = useMemo(() => {
    const groups: Record<string, ManifestEntry[]> = {};
    filteredEntries.forEach((entry) => {
      const parts = entry.path.split("/");
      const dir = parts.length > 2 ? "/" + parts[1] : "/";
      if (!groups[dir]) groups[dir] = [];
      groups[dir].push(entry);
    });
    return groups;
  }, [filteredEntries]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <ErrorAlert message={error} onRetry={loadData} />
        <button
          type="button"
          onClick={() => navigate("/assets")}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          返回资产列表
        </button>
      </div>
    );
  }

  return (
    <PrerequisiteGuard requireDID={true}>
      <div className="p-6">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
          <Link to="/assets" className="hover:text-blue-600">
            资产
          </Link>
          <span>/</span>
          <span className="text-slate-900">
            发行方资产清单
            {manifest?.issuerName && ` · ${manifest.issuerName}`}
          </span>
        </div>

        {!manifest ? (
          <Card title="发行方资产清单">
            <div className="text-center py-12 text-slate-500">
              该发行方暂未提交资产清单
            </div>
            <div className="flex justify-center">
              <Link
                to="/assets"
                className="text-sm text-blue-600 hover:underline"
              >
                返回资产列表
              </Link>
            </div>
          </Card>
        ) : (
          <>
            {/* 发行方信息 */}
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-100 rounded-lg">
                  <svg className="w-8 h-8 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900">
                    {manifest.issuerName || "发行方资产清单"}
                  </h1>
                  <p className="font-mono text-sm text-slate-500 mt-1 break-all" title={manifest.issuerDid}>
                    {manifest.issuerDid}
                  </p>
                  <Link
                    to={`/nodes/${encodeURIComponent(manifest.issuerDid)}`}
                    className="text-sm text-blue-600 hover:underline mt-1 inline-block"
                  >
                    查看节点详情
                  </Link>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate("/assets")}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                返回资产列表
              </button>
            </div>

            {/* 链上锚定状态卡片 */}
            {(() => {
              const anchorConfig = ANCHOR_STATUS_CONFIG[manifest.anchorStatus] || ANCHOR_STATUS_CONFIG.pending;
              return (
                <div className={`border-2 rounded-lg p-5 mb-6 ${anchorConfig.bgColor} ${anchorConfig.borderColor}`}>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      {manifest.anchorStatus === "confirmed" ? (
                        <div className="p-2 bg-green-100 rounded-full">
                          <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                          </svg>
                        </div>
                      ) : (
                        <div className="p-2 bg-yellow-100 rounded-full">
                          <svg className="w-6 h-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                      )}
                      <div>
                        <span className={`text-lg font-semibold ${anchorConfig.color}`}>
                          {anchorConfig.label}
                        </span>
                        {manifest.anchorStatus === "confirmed" && (
                          <span className="text-sm text-slate-600 ml-2">· PoA 链</span>
                        )}
                      </div>
                    </div>
                    {manifest.blockNumber != null && (
                      <div className="text-right">
                        <div className="text-sm text-slate-500">区块号</div>
                        <div className="font-mono text-lg font-bold text-slate-900">#{manifest.blockNumber}</div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-200/50">
                    <div className="text-xs text-slate-500 mb-1">Manifest Root (CID)</div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 font-mono text-sm text-slate-900 bg-white/50 px-3 py-2 rounded border border-slate-200 break-all">
                        {manifest.manifestRoot}
                      </code>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard.writeText(manifest.manifestRoot)}
                        className="p-2 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded"
                        title="复制"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-500">提交时间：</span>
                      <span className="text-slate-900">{new Date(manifest.submittedAt).toLocaleString("zh-CN")}</span>
                    </div>
                    {manifest.anchoredAt && (
                      <div>
                        <span className="text-slate-500">锚定时间：</span>
                        <span className="text-slate-900">{new Date(manifest.anchoredAt).toLocaleString("zh-CN")}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}

            {/* 统计摘要 */}
            {stats && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <StatCard
                  label="资源总数"
                  value={manifest.totalEntries}
                  icon={
                    <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                    </svg>
                  }
                />
                <StatCard
                  label="总大小"
                  value={formatBytes(stats.totalSize)}
                  icon={
                    <svg className="w-5 h-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                    </svg>
                  }
                />
                <StatCard
                  label="PDF 文档"
                  value={stats.fileTypes["pdf"] || 0}
                  icon={<FileIcon category="pdf" />}
                />
                <StatCard
                  label="图片"
                  value={stats.fileTypes["image"] || 0}
                  icon={<FileIcon category="image" />}
                />
              </div>
            )}

            {/* 资源条目列表 */}
            <Card title="资源条目列表" className="mb-6">
              {hasAssetView ? (
                <>
                  {/* 搜索和视图切换 */}
                  <div className="flex items-center justify-between mb-4">
                    <input
                      type="text"
                      placeholder="搜索路径或哈希..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="px-3 py-2 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-slate-500">视图：</span>
                      <button
                        type="button"
                        onClick={() => setViewMode("flat")}
                        className={`px-3 py-1 text-xs rounded ${viewMode === "flat" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-600"}`}
                      >
                        平铺
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode("grouped")}
                        className={`px-3 py-1 text-xs rounded ${viewMode === "grouped" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-600"}`}
                      >
                        目录
                      </button>
                    </div>
                  </div>

                  {filteredEntries.length === 0 ? (
                    <div className="text-center py-8 text-slate-500">
                      {searchQuery ? "未找到匹配的条目" : "暂无资源条目"}
                    </div>
                  ) : viewMode === "flat" ? (
                    <div className="border border-slate-200 rounded-lg overflow-hidden">
                      <table className="w-full text-sm">
                        <thead className="bg-slate-50 border-b border-slate-200">
                          <tr>
                            <th className="text-left px-4 py-2 font-medium text-slate-600">路径</th>
                            <th className="text-left px-4 py-2 font-medium text-slate-600">SHA256</th>
                            <th className="text-left px-4 py-2 font-medium text-slate-600">大小</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {filteredEntries.map((entry, i) => {
                            const ext = getFileExtension(entry.path);
                            const category = getFileCategory(ext);
                            return (
                              <tr key={`${entry.path}-${i}`} className="hover:bg-slate-50">
                                <td className="px-4 py-2">
                                  <div className="flex items-center gap-2">
                                    <FileIcon category={category} />
                                    <span className="font-mono text-xs text-slate-900 break-all">{entry.path}</span>
                                    {entry.assetId && (
                                      <Link
                                        to={`/assets/${encodeURIComponent(entry.assetId)}`}
                                        className="text-xs text-blue-600 hover:underline whitespace-nowrap"
                                      >
                                        已关联
                                      </Link>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-2">
                                  <code className="font-mono text-xs text-slate-600" title={entry.sha256}>
                                    {entry.sha256.slice(0, 16)}...
                                  </code>
                                </td>
                                <td className="px-4 py-2 text-slate-600 whitespace-nowrap">
                                  {formatBytes(entry.size)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(groupedEntries).map(([dir, entries]) => (
                        <div key={dir} className="border border-slate-200 rounded-lg overflow-hidden">
                          <div className="bg-slate-50 px-4 py-2 border-b border-slate-200 flex items-center gap-2">
                            <svg className="w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                            </svg>
                            <span className="font-mono text-sm text-slate-700">{dir}</span>
                            <span className="text-xs text-slate-500">({entries.length} 文件)</span>
                          </div>
                          <div className="divide-y divide-slate-100">
                            {entries.map((entry, i) => {
                              const ext = getFileExtension(entry.path);
                              const category = getFileCategory(ext);
                              const fileName = entry.path.split("/").pop();
                              return (
                                <div key={`${entry.path}-${i}`} className="px-4 py-2 flex items-center justify-between hover:bg-slate-50">
                                  <div className="flex items-center gap-2">
                                    <FileIcon category={category} />
                                    <span className="text-sm text-slate-900">{fileName}</span>
                                  </div>
                                  <span className="text-sm text-slate-500">{formatBytes(entry.size)}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 text-sm text-slate-500 text-center">
                    共 {filteredEntries.length} 条记录
                    {searchQuery && filteredEntries.length !== manifest.entries.length && (
                      <span>（筛选自 {manifest.entries.length} 条）</span>
                    )}
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-500 mb-3">
                    创建 DID 后可查看完整资源条目列表
                  </p>
                  <Link
                    to="/did/create"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    立即创建 DID
                  </Link>
                </div>
              )}
            </Card>
          </>
        )}
      </div>
    </PrerequisiteGuard>
  );
}
