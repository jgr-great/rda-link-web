import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import type { IssuerAssetManifest, ManifestEntry } from "@/types/asset";
import { ANCHOR_STATUS_CONFIG, formatBytes, getFileExtension, getFileCategory } from "./manifest-utils";
import { FileIcon } from "./FileIcon";

// ---------------------------------------------------------------------------
// Hook: manifest 条目的搜索、筛选、分组逻辑
// ---------------------------------------------------------------------------

export function useManifestFilter(entries: ManifestEntry[]) {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"flat" | "grouped">("flat");

  const filtered = useMemo(() => {
    if (!search.trim()) return entries;
    const q = search.toLowerCase();
    return entries.filter(
      (e) => e.path.toLowerCase().includes(q) || e.sha256.toLowerCase().includes(q)
    );
  }, [entries, search]);

  const grouped = useMemo(() => {
    const groups: Record<string, ManifestEntry[]> = {};
    filtered.forEach((entry) => {
      const parts = entry.path.split("/");
      const dir = parts.length > 2 ? "/" + parts[1] : "/";
      if (!groups[dir]) groups[dir] = [];
      groups[dir].push(entry);
    });
    return groups;
  }, [filtered]);

  return { search, setSearch, viewMode, setViewMode, filtered, grouped };
}

// ---------------------------------------------------------------------------
// Hook: manifest 统计摘要
// ---------------------------------------------------------------------------

export function useManifestStats(manifest: IssuerAssetManifest | null) {
  return useMemo(() => {
    if (!manifest) return null;
    const totalSize = manifest.entries.reduce((sum, e) => sum + e.size, 0);
    const fileTypes: Record<string, number> = {};
    manifest.entries.forEach((e) => {
      const cat = getFileCategory(getFileExtension(e.path));
      fileTypes[cat] = (fileTypes[cat] || 0) + 1;
    });
    return { totalSize, fileTypes };
  }, [manifest]);
}

// ---------------------------------------------------------------------------
// 锚定状态卡片
// ---------------------------------------------------------------------------

export function AnchorStatusBanner({ manifest }: { manifest: IssuerAssetManifest }) {
  const anchorConfig = ANCHOR_STATUS_CONFIG[manifest.anchorStatus] || ANCHOR_STATUS_CONFIG.pending;

  return (
    <div className={`border-2 rounded-lg p-4 ${anchorConfig.bgColor} ${anchorConfig.borderColor}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          {manifest.anchorStatus === "confirmed" ? (
            <div className="p-2 bg-green-100 rounded-full">
              <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
            </div>
          ) : (
            <div className="p-2 bg-yellow-100 rounded-full">
              <svg className="w-5 h-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          )}
          <div>
            <span className={`text-base font-semibold ${anchorConfig.color}`}>{anchorConfig.label}</span>
            {manifest.anchorStatus === "confirmed" && <span className="text-sm text-slate-600 ml-2">· PoA 链</span>}
          </div>
        </div>
        {manifest.blockNumber != null && (
          <div className="text-right">
            <div className="text-xs text-slate-500">区块号</div>
            <div className="font-mono text-base font-bold text-slate-900">#{manifest.blockNumber}</div>
          </div>
        )}
      </div>
      <div className="mt-3 pt-3 border-t border-slate-200/50">
        <div className="text-xs text-slate-500 mb-1">Manifest Root (CID)</div>
        <div className="flex items-center gap-2">
          <code className="flex-1 font-mono text-xs text-slate-900 bg-white/50 px-2 py-1.5 rounded border border-slate-200 break-all">
            {manifest.manifestRoot}
          </code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(manifest.manifestRoot)}
            className="p-1.5 text-slate-500 hover:text-slate-700 hover:bg-white/50 rounded"
            title="复制"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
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
}

// ---------------------------------------------------------------------------
// 统计摘要（紧凑样式，用于内嵌场景）
// ---------------------------------------------------------------------------

export function ManifestStatsGrid({ manifest, stats }: {
  manifest: IssuerAssetManifest;
  stats: { totalSize: number; fileTypes: Record<string, number> };
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      <StatBlock label="资源总数" value={manifest.totalEntries} />
      <StatBlock label="总大小" value={formatBytes(stats.totalSize)} />
      <StatBlock label="PDF 文档" value={stats.fileTypes["pdf"] || 0} />
      <StatBlock label="图片" value={stats.fileTypes["image"] || 0} />
    </div>
  );
}

function StatBlock({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-slate-50 rounded-lg p-3 text-center">
      <div className="text-lg font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 条目列表（含搜索栏、视图切换、平铺/目录两种渲染）
// ---------------------------------------------------------------------------

export function ManifestEntryList({ search, onSearchChange, viewMode, onViewModeChange, entries, groupedEntries, totalEntries }: {
  search: string;
  onSearchChange: (v: string) => void;
  viewMode: "flat" | "grouped";
  onViewModeChange: (v: "flat" | "grouped") => void;
  entries: ManifestEntry[];
  groupedEntries: Record<string, ManifestEntry[]>;
  totalEntries: number;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <input
          type="text"
          placeholder="搜索路径或哈希..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm w-56 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">视图：</span>
          <button
            type="button"
            onClick={() => onViewModeChange("flat")}
            className={`px-2.5 py-1 text-xs rounded ${viewMode === "flat" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-600"}`}
          >
            平铺
          </button>
          <button
            type="button"
            onClick={() => onViewModeChange("grouped")}
            className={`px-2.5 py-1 text-xs rounded ${viewMode === "grouped" ? "bg-blue-100 text-blue-800" : "bg-slate-100 text-slate-600"}`}
          >
            目录
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="text-center py-6 text-slate-500 text-sm">
          {search ? "未找到匹配的条目" : "暂无资源条目"}
        </div>
      ) : viewMode === "flat" ? (
        <FlatEntryTable entries={entries} />
      ) : (
        <GroupedEntryView groups={groupedEntries} />
      )}

      <div className="mt-3 text-xs text-slate-500 text-center">
        共 {entries.length} 条记录
        {search && entries.length !== totalEntries && (
          <span>（筛选自 {totalEntries} 条）</span>
        )}
      </div>
    </div>
  );
}

function FlatEntryTable({ entries }: { entries: ManifestEntry[] }) {
  return (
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
          {entries.map((entry, i) => {
            const category = getFileCategory(getFileExtension(entry.path));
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
                        查看资产
                      </Link>
                    )}
                  </div>
                </td>
                <td className="px-4 py-2">
                  <code className="font-mono text-xs text-slate-600" title={entry.sha256}>
                    {entry.sha256.slice(0, 16)}...
                  </code>
                </td>
                <td className="px-4 py-2 text-slate-600 whitespace-nowrap">{formatBytes(entry.size)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function GroupedEntryView({ groups }: { groups: Record<string, ManifestEntry[]> }) {
  return (
    <div className="space-y-3">
      {Object.entries(groups).map(([dir, entries]) => (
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
              const category = getFileCategory(getFileExtension(entry.path));
              const fileName = entry.path.split("/").pop();
              return (
                <div key={`${entry.path}-${i}`} className="px-4 py-2 flex items-center justify-between hover:bg-slate-50">
                  <div className="flex items-center gap-2">
                    <FileIcon category={category} />
                    <span className="text-sm text-slate-900">{fileName}</span>
                    {entry.assetId && (
                      <Link
                        to={`/assets/${encodeURIComponent(entry.assetId)}`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        查看资产
                      </Link>
                    )}
                  </div>
                  <span className="text-sm text-slate-500">{formatBytes(entry.size)}</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
