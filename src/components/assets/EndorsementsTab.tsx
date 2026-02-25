import { useState, useEffect, useCallback } from "react";
import type { EndorsementVCListItem } from "@/types/endorsement";
import { ENDORSEMENT_CATEGORY_CONFIG, ENDORSEMENT_CONCLUSION_CONFIG } from "@/types/endorsement";
import { endorsementsApi } from "@/api/endorsements";
import { LoadingSpinner, Card } from "@/components/ui";
import { useHasCapability } from "@/stores/auth";

interface EndorsementsTabProps {
  assetId: string;
}

export function EndorsementsTab({ assetId }: EndorsementsTabProps) {
  const hasAssetView = useHasCapability("ASSET_VIEW");
  const [endorsements, setEndorsements] = useState<EndorsementVCListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await endorsementsApi.getAssetEndorsements(assetId);
      setEndorsements(res);
    } catch {
      setEndorsements([]);
    } finally {
      setLoading(false);
      setLoaded(true);
    }
  }, [assetId]);

  useEffect(() => {
    if (!loaded && hasAssetView) load();
  }, [loaded, hasAssetView, load]);

  return (
    <Card>
      {!hasAssetView ? (
        <div className="text-center py-8 text-slate-500">该资产暂无背书记录</div>
      ) : loading ? (
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : endorsements.length === 0 ? (
        <div className="text-center py-8 text-slate-500">该资产暂无背书记录</div>
      ) : (
        <div className="space-y-4">
          {endorsements.map((vc) => (
            <EndorsementCard key={vc.id} vc={vc} />
          ))}
        </div>
      )}
    </Card>
  );
}

function EndorsementCard({ vc }: { vc: EndorsementVCListItem }) {
  const categoryConfig = ENDORSEMENT_CATEGORY_CONFIG[vc.category];
  const conclusionConfig = ENDORSEMENT_CONCLUSION_CONFIG[vc.conclusion];
  const isExpired = vc.status === "EXPIRED" || (vc.expiresAt && new Date(vc.expiresAt) < new Date());
  const isRevoked = vc.status === "REVOKED";

  return (
    <div
      className={`border rounded-lg p-4 ${
        isRevoked
          ? "border-red-200 bg-red-50"
          : isExpired
            ? "border-orange-200 bg-orange-50"
            : "border-slate-200"
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
              {categoryConfig.label}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded ${conclusionConfig.bgColor} ${conclusionConfig.color}`}>
              {conclusionConfig.label}
            </span>
            {isRevoked && (
              <span className="text-xs px-2 py-0.5 rounded bg-red-100 text-red-800">已撤销</span>
            )}
            {isExpired && !isRevoked && (
              <span className="text-xs px-2 py-0.5 rounded bg-orange-100 text-orange-800">已过期</span>
            )}
          </div>
          <p className="text-sm text-slate-700 mb-2">{vc.summary}</p>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span>专家：{vc.expert.name}</span>
            {vc.expert.reputation !== undefined && <span>声誉：{vc.expert.reputation}</span>}
            <span>签发时间：{new Date(vc.issuedAt).toLocaleDateString("zh-CN")}</span>
            {vc.expiresAt && (
              <span>有效期至：{new Date(vc.expiresAt).toLocaleDateString("zh-CN")}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
