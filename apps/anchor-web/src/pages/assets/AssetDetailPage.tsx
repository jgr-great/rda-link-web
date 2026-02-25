import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import type { AssetDetail } from "@/types/asset";
import {
  ASSET_TYPE_CONFIG,
  ASSET_STATUS_CONFIG,
  COMPLIANCE_STATUS_CONFIG,
} from "@/types/asset";
import { assetsApi } from "@/api/assets";
import { LoadingSpinner, ErrorAlert } from "@/components/ui";
import { PrerequisiteGuard } from "@/components/did/PrerequisiteGuard";
import { useHasCapability } from "@/stores/auth";
import { AssetInfoTab, EndorsementsTab, IssuerTab } from "@/components/assets";

export function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const hasAssetView = useHasCapability("ASSET_VIEW");
  const hasAssetInvest = useHasCapability("ASSET_INVEST");
  const hasAccredited = useHasCapability("ASSET_INVEST_ACCREDITED");

  const [asset, setAsset] = useState<AssetDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"info" | "endorsements" | "issuer">("info");

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await assetsApi.getDetail(id);
      setAsset(res);
    } catch (err: unknown) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? (err as { message: string }).message
          : err instanceof Error
            ? err.message
            : "加载失败";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isAccreditedOnly =
    asset?.accreditedOnly === true ||
    asset?.requiredKycLevel === "ACCREDITED";
  const canInvest =
    hasAssetView &&
    hasAssetInvest &&
    (!isAccreditedOnly || hasAccredited);
  const investButtonText = !hasAssetInvest
    ? "完成 KYC 后可投资"
    : isAccreditedOnly && !hasAccredited
      ? "该资产仅限合格投资者"
      : "投资";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !asset) {
    return (
      <div className="p-6">
        <ErrorAlert message={error || "资产不存在"} onRetry={loadData} />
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

  const tabs: { key: typeof tab; label: string }[] = [
    { key: "info", label: "基本信息" },
    { key: "endorsements", label: "背书记录" },
    { key: "issuer", label: "发行方" },
  ];

  return (
    <PrerequisiteGuard requireDID={true}>
      <div className="p-6">
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-4">
          <Link to="/assets" className="hover:text-blue-600">
            资产市场
          </Link>
          <span>/</span>
          <Link to={`/scopes/${asset.projectId}`} className="hover:text-blue-600 truncate">
            {asset.projectName}
          </Link>
          <span>/</span>
          <span className="text-slate-900 truncate">{asset.name}</span>
        </nav>

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{asset.name}</h1>
            <div className="flex items-center gap-2 flex-wrap mt-2">
              <span className={`text-xs px-2 py-0.5 rounded ${ASSET_TYPE_CONFIG[asset.type].label ? "bg-slate-100 text-slate-700" : ""}`}>
                {ASSET_TYPE_CONFIG[asset.type].label}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded ${ASSET_STATUS_CONFIG[asset.status].bgColor} ${ASSET_STATUS_CONFIG[asset.status].color}`}>
                {ASSET_STATUS_CONFIG[asset.status].label}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded ${COMPLIANCE_STATUS_CONFIG[asset.complianceStatus].bgColor} ${COMPLIANCE_STATUS_CONFIG[asset.complianceStatus].color}`}>
                {COMPLIANCE_STATUS_CONFIG[asset.complianceStatus].label}
              </span>
            </div>
            {asset.summary && (
              <p className="text-slate-500 text-sm mt-2 max-w-2xl">{asset.summary}</p>
            )}
            <p className="text-sm text-blue-600 mt-2">
              所属项目：
              <Link to={`/scopes/${asset.projectId}`} className="hover:underline">
                {asset.projectName}
              </Link>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/assets")}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              返回列表
            </button>
            <button
              type="button"
              disabled={!canInvest}
              title={!canInvest ? investButtonText : undefined}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
            >
              {investButtonText}
            </button>
          </div>
        </div>

        <div className="border-b border-slate-200 mb-6">
          <div className="flex gap-6">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`pb-3 text-sm font-medium border-b-2 -mb-px transition-colors ${
                  tab === t.key
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {tab === "info" && <AssetInfoTab asset={asset} />}
        {tab === "endorsements" && <EndorsementsTab assetId={asset.id} />}
        {tab === "issuer" && <IssuerTab asset={asset} />}
      </div>
    </PrerequisiteGuard>
  );
}
