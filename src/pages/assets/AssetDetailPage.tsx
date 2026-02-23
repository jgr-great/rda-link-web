import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import type { AssetDetail } from "@/types/asset";
import {
  ASSET_TYPE_CONFIG,
  ASSET_STATUS_CONFIG,
  COMPLIANCE_STATUS_CONFIG,
} from "@/types/asset";
import type { EndorsementVCListItem } from "@/types/endorsement";
import {
  ENDORSEMENT_CATEGORY_CONFIG,
  ENDORSEMENT_CONCLUSION_CONFIG,
} from "@/types/endorsement";
import { assetsApi } from "@/api/assets";
import { endorsementsApi } from "@/api/endorsements";
import { LoadingSpinner, ErrorAlert, Card } from "@/components/ui";
import { PrerequisiteGuard } from "@/components/did/PrerequisiteGuard";
import { useHasCapability } from "@/stores/auth";

function InfoRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="text-slate-500 shrink-0">{label}</dt>
      <dd className="text-slate-900 text-right min-w-0">
        {children ?? (value ?? "-")}
      </dd>
    </div>
  );
}

export function AssetDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const hasAssetView = useHasCapability("ASSET_VIEW");
  const hasAssetInvest = useHasCapability("ASSET_INVEST");
  const hasAccredited = useHasCapability("ASSET_INVEST_ACCREDITED");

  const [asset, setAsset] = useState<AssetDetail | null>(null);
  const [endorsements, setEndorsements] = useState<EndorsementVCListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [endorsementsLoading, setEndorsementsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const loadEndorsements = useCallback(async () => {
    if (!id) return;
    try {
      setEndorsementsLoading(true);
      const res = await endorsementsApi.getAssetEndorsements(id);
      setEndorsements(res);
    } catch {
      // 静默处理背书加载失败
    } finally {
      setEndorsementsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (asset && hasAssetView) {
      loadEndorsements();
    }
  }, [asset, hasAssetView, loadEndorsements]);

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
        <ErrorAlert
          message={error || "资产不存在"}
          onRetry={loadData}
        />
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
          <span className="text-slate-900 truncate">{asset.name}</span>
        </div>

        <div className="flex items-start justify-between mb-6">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-2xl font-bold text-slate-900">{asset.name}</h1>
              <span
                className={`text-xs px-2 py-0.5 rounded ${ASSET_TYPE_CONFIG[asset.type].label ? "bg-slate-100 text-slate-700" : ""}`}
              >
                {ASSET_TYPE_CONFIG[asset.type].label}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded ${ASSET_STATUS_CONFIG[asset.status].bgColor} ${ASSET_STATUS_CONFIG[asset.status].color}`}
              >
                {ASSET_STATUS_CONFIG[asset.status].label}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded ${COMPLIANCE_STATUS_CONFIG[asset.complianceStatus].bgColor} ${COMPLIANCE_STATUS_CONFIG[asset.complianceStatus].color}`}
              >
                {COMPLIANCE_STATUS_CONFIG[asset.complianceStatus].label}
              </span>
            </div>
            {asset.summary && (
              <p className="text-slate-500 text-sm mt-2 max-w-2xl">{asset.summary}</p>
            )}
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

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <Card title="基本信息">
            <dl className="space-y-1 text-sm">
              <InfoRow label="资产名称" value={asset.name} />
              <InfoRow label="资产类型" value={ASSET_TYPE_CONFIG[asset.type].label} />
              <InfoRow label="状态" value={ASSET_STATUS_CONFIG[asset.status].label} />
              <InfoRow label="合规状态" value={COMPLIANCE_STATUS_CONFIG[asset.complianceStatus].label} />
              {asset.accreditedOnly != null && (
                <InfoRow label="仅限合格投资者" value={asset.accreditedOnly ? "是" : "否"} />
              )}
              <InfoRow label="创建时间" value={asset.createdAt ? new Date(asset.createdAt).toLocaleString("zh-CN") : undefined} />
              {asset.updatedAt && (
                <InfoRow label="更新时间" value={new Date(asset.updatedAt).toLocaleString("zh-CN")} />
              )}
            </dl>
            {asset.description && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="text-slate-500 text-sm mb-1">详细描述</div>
                <p className="text-slate-700 text-sm whitespace-pre-wrap">{asset.description}</p>
              </div>
            )}
            {asset.complianceNote && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="text-slate-500 text-sm mb-1">合规说明</div>
                <p className="text-slate-700 text-sm">{asset.complianceNote}</p>
              </div>
            )}
          </Card>

          <Card title="发行方">
            {asset.issuer ? (
              <dl className="space-y-1 text-sm">
                <InfoRow label="机构名称" value={asset.issuer.name} />
                <InfoRow label="DID">
                  <span className="font-mono text-xs break-all" title={asset.issuer.did}>
                    {asset.issuer.did}
                  </span>
                </InfoRow>
                {asset.issuer.jurisdiction && (
                  <InfoRow label="管辖区域" value={asset.issuer.jurisdiction} />
                )}
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to={`/assets/issuer/${encodeURIComponent(asset.issuer.did)}`}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    查看该发行方资产清单
                  </Link>
                  <Link
                    to={`/nodes/${encodeURIComponent(asset.issuer.did)}`}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    查看节点详情
                  </Link>
                </div>
              </dl>
            ) : (
              <dl className="space-y-1 text-sm">
                <InfoRow label="发行方 DID">
                  <span className="font-mono text-xs break-all" title={asset.issuerDid}>
                    {asset.issuerDid}
                  </span>
                </InfoRow>
                {asset.issuerName && <InfoRow label="发行方名称" value={asset.issuerName} />}
                <div className="pt-2 flex flex-wrap gap-3">
                  <Link
                    to={`/assets/issuer/${encodeURIComponent(asset.issuerDid)}`}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    查看该发行方资产清单
                  </Link>
                  <Link
                    to={`/nodes/${encodeURIComponent(asset.issuerDid)}`}
                    className="text-sm text-blue-600 hover:underline"
                  >
                    查看节点详情
                  </Link>
                </div>
              </dl>
            )}
          </Card>
        </div>

        {/* 背书记录 */}
        {hasAssetView && (
          <Card title="背书记录" className="mb-6">
            {endorsementsLoading ? (
              <div className="flex items-center justify-center py-8">
                <LoadingSpinner />
              </div>
            ) : endorsements.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                暂无背书记录
              </div>
            ) : (
              <div className="space-y-4">
                {endorsements.map((vc) => {
                  const categoryConfig = ENDORSEMENT_CATEGORY_CONFIG[vc.category];
                  const conclusionConfig = ENDORSEMENT_CONCLUSION_CONFIG[vc.conclusion];
                  const isExpired = vc.status === "EXPIRED" || (vc.expiresAt && new Date(vc.expiresAt) < new Date());
                  const isRevoked = vc.status === "REVOKED";

                  return (
                    <div
                      key={vc.id}
                      className={`border rounded-lg p-4 ${isRevoked ? "border-red-200 bg-red-50" : isExpired ? "border-orange-200 bg-orange-50" : "border-slate-200"}`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {categoryConfig.label}
                            </span>
                            <span
                              className={`text-xs px-2 py-0.5 rounded ${conclusionConfig.bgColor} ${conclusionConfig.color}`}
                            >
                              {conclusionConfig.label}
                            </span>
                            {isRevoked && (
                              <span className="text-xs px-2 py-0.5 rounded bg-red-100 text-red-800">
                                已撤销
                              </span>
                            )}
                            {isExpired && !isRevoked && (
                              <span className="text-xs px-2 py-0.5 rounded bg-orange-100 text-orange-800">
                                已过期
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-slate-700 mb-2">{vc.summary}</p>
                          <div className="flex items-center gap-4 text-xs text-slate-500">
                            <span>专家：{vc.expert.name}</span>
                            {vc.expert.reputation !== undefined && (
                              <span>声誉：{vc.expert.reputation}</span>
                            )}
                            <span>
                              签发时间：{new Date(vc.issuedAt).toLocaleDateString("zh-CN")}
                            </span>
                            {vc.expiresAt && (
                              <span>
                                有效期至：{new Date(vc.expiresAt).toLocaleDateString("zh-CN")}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        )}
      </div>
    </PrerequisiteGuard>
  );
}
