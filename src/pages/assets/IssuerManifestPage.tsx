import { useState, useEffect, useCallback } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import type { IssuerAssetManifest } from "@/types/asset";
import { assetsApi } from "@/api/assets";
import { LoadingSpinner, ErrorAlert, Card } from "@/components/ui";
import { PrerequisiteGuard } from "@/components/did/PrerequisiteGuard";
import { useHasCapability } from "@/stores/auth";
import { formatBytes, FileIcon } from "@/components/assets";
import {
  AnchorStatusBanner,
  ManifestEntryList,
  useManifestFilter,
  useManifestStats,
} from "@/components/assets/ManifestDisplay";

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
  const [issuerAssetCount, setIssuerAssetCount] = useState<number | null>(null);

  const stats = useManifestStats(manifest);
  const { search, setSearch, viewMode, setViewMode, filtered, grouped } = useManifestFilter(manifest?.entries ?? []);

  const loadData = useCallback(async () => {
    if (!did) return;
    try {
      setLoading(true);
      setError(null);
      const [manifestRes, assetsRes] = await Promise.all([
        assetsApi.getManifestByIssuer(did),
        assetsApi.list({ issuer: did, pageSize: 1 }).catch(() => null),
      ]);
      setManifest(manifestRes ?? null);
      if (assetsRes) setIssuerAssetCount(assetsRes.pagination.total);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [did]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
          返回资产市场
        </button>
      </div>
    );
  }

  return (
    <PrerequisiteGuard requireDID={true}>
      <div className="p-6">
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-4">
          <Link to="/assets" className="hover:text-blue-600">
            资产市场
          </Link>
          <span>/</span>
          <span className="text-slate-900">
            发行方资产清单
            {manifest?.issuerName && ` · ${manifest.issuerName}`}
          </span>
        </nav>

        {!manifest ? (
          <Card title="发行方资产清单">
            <div className="text-center py-12 text-slate-500">该发行方暂未提交资产清单</div>
            <div className="flex justify-center">
              <Link to="/assets" className="text-sm text-blue-600 hover:underline">
                返回资产市场
              </Link>
            </div>
          </Card>
        ) : (
          <>
            {/* 发行方信息头部 */}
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
                  <div className="flex items-center gap-4 mt-2">
                    <Link
                      to={`/nodes/${encodeURIComponent(manifest.issuerDid)}`}
                      className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      查看节点详情
                    </Link>
                    {issuerAssetCount != null && (
                      <span className="text-sm text-slate-500">
                        该发行方共 <span className="font-semibold text-slate-900">{issuerAssetCount}</span> 个资产
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate("/assets")}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                返回资产市场
              </button>
            </div>

            {/* 锚定状态 */}
            <div className="mb-6">
              <AnchorStatusBanner manifest={manifest} />
            </div>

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
                <StatCard label="PDF 文档" value={stats.fileTypes["pdf"] || 0} icon={<FileIcon category="pdf" />} />
                <StatCard label="图片" value={stats.fileTypes["image"] || 0} icon={<FileIcon category="image" />} />
              </div>
            )}

            {/* 资源条目 */}
            <Card title="资源条目列表" className="mb-6">
              {hasAssetView ? (
                <ManifestEntryList
                  entries={filtered}
                  groupedEntries={grouped}
                  search={search}
                  onSearchChange={setSearch}
                  viewMode={viewMode}
                  onViewModeChange={setViewMode}
                  totalEntries={manifest.entries.length}
                />
              ) : (
                <div className="text-center py-8">
                  <p className="text-slate-500 mb-3">创建 DID 后可查看完整资源条目列表</p>
                  <Link to="/did/create" className="text-sm text-blue-600 hover:underline">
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
