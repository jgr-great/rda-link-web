import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import type { AssetDetail, AssetListItem } from "@/types/asset";
import { ASSET_TYPE_CONFIG, ASSET_STATUS_CONFIG } from "@/types/asset";
import { assetsApi } from "@/api/assets";
import { LoadingSpinner, Card, InfoGrid, InfoItem } from "@/components/ui";
import {
  AnchorStatusBanner,
  ManifestStatsGrid,
  ManifestEntryList,
  useManifestFilter,
  useManifestStats,
} from "./ManifestDisplay";

interface IssuerTabProps {
  asset: AssetDetail;
}

export function IssuerTab({ asset }: IssuerTabProps) {
  const issuerDid = asset.issuer?.did ?? asset.issuerDid;

  return (
    <div className="space-y-6">
      <IssuerInfoCard asset={asset} issuerDid={issuerDid} />
      <IssuerAssetsCard assetId={asset.id} issuerDid={issuerDid} />
      <ManifestCard issuerDid={issuerDid} />
    </div>
  );
}

function IssuerInfoCard({ asset, issuerDid }: { asset: AssetDetail; issuerDid: string }) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-slate-100 rounded-full">
            <svg className="w-6 h-6 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-slate-900">
              {asset.issuer?.name ?? asset.issuerName ?? "-"}
            </h3>
            <p className="font-mono text-sm text-slate-500 mt-0.5 break-all">{issuerDid}</p>
          </div>
        </div>
        <Link
          to={`/nodes/${encodeURIComponent(issuerDid)}`}
          className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 shrink-0"
        >
          查看节点详情
        </Link>
      </div>
      {(asset.issuer?.nameEn || asset.issuer?.jurisdiction) && (
        <div className="mt-4 pt-4 border-t border-slate-100">
          <InfoGrid columns={2}>
            {asset.issuer?.nameEn && <InfoItem label="英文名称" value={asset.issuer.nameEn} />}
            {asset.issuer?.jurisdiction && <InfoItem label="管辖区域" value={asset.issuer.jurisdiction} />}
          </InfoGrid>
        </div>
      )}
    </Card>
  );
}

function IssuerAssetsCard({ assetId, issuerDid }: { assetId: string; issuerDid: string }) {
  const [assets, setAssets] = useState<AssetListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    assetsApi
      .list({ issuer: issuerDid, pageSize: 6 })
      .then((res) => {
        const others = res.data.filter((a) => a.id !== assetId);
        setAssets(others.slice(0, 5));
        setTotal(res.pagination.total - (res.data.length - others.length));
      })
      .catch(() => setAssets([]))
      .finally(() => setLoading(false));
  }, [issuerDid, assetId]);

  return (
    <Card title="该发行方的其他资产">
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : assets.length === 0 ? (
        <div className="text-center py-8 text-slate-500">该发行方暂无其他资产</div>
      ) : (
        <>
          <div className="divide-y divide-slate-100">
            {assets.map((a) => (
              <Link
                key={a.id}
                to={`/assets/${encodeURIComponent(a.id)}`}
                className="flex items-center justify-between py-3 px-1 hover:bg-slate-50 rounded transition-colors block"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-sm font-medium text-slate-900 truncate">{a.name}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700 shrink-0">
                    {ASSET_TYPE_CONFIG[a.type].label}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded shrink-0 ${ASSET_STATUS_CONFIG[a.status].bgColor} ${ASSET_STATUS_CONFIG[a.status].color}`}>
                    {ASSET_STATUS_CONFIG[a.status].label}
                  </span>
                </div>
                <span className="text-xs text-slate-500 shrink-0 ml-4">
                  {new Date(a.createdAt).toLocaleDateString("zh-CN")}
                </span>
              </Link>
            ))}
          </div>
          {total > 5 && (
            <div className="mt-3 pt-3 border-t border-slate-100 text-center">
              <Link
                to={`/assets?issuer=${encodeURIComponent(issuerDid)}`}
                className="text-sm text-blue-600 hover:underline"
              >
                查看全部 {total} 个资产
              </Link>
            </div>
          )}
        </>
      )}
    </Card>
  );
}

function ManifestCard({ issuerDid }: { issuerDid: string }) {
  const [manifest, setManifest] = useState<import("@/types/asset").IssuerAssetManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const stats = useManifestStats(manifest);
  const { search, setSearch, viewMode, setViewMode, filtered, grouped } = useManifestFilter(manifest?.entries ?? []);

  useEffect(() => {
    assetsApi
      .getManifestByIssuer(issuerDid)
      .then((res) => setManifest(res))
      .catch(() => setManifest(null))
      .finally(() => setLoading(false));
  }, [issuerDid]);

  return (
    <Card title="资产清单 (Manifest)">
      {loading ? (
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner />
        </div>
      ) : !manifest ? (
        <div className="text-center py-8 text-slate-500">该发行方暂未提交资产清单</div>
      ) : (
        <div className="space-y-5">
          <AnchorStatusBanner manifest={manifest} />
          {stats && <ManifestStatsGrid manifest={manifest} stats={stats} />}
          <ManifestEntryList
            entries={filtered}
            groupedEntries={grouped}
            search={search}
            onSearchChange={setSearch}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            totalEntries={manifest.entries.length}
          />
        </div>
      )}
    </Card>
  );
}
