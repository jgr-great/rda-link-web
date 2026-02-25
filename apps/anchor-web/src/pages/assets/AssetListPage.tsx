import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import type { AssetListItem, AssetStatus, AssetType } from "@/types/asset";
import {
  ASSET_STATUS_CONFIG,
  ASSET_TYPE_CONFIG,
  COMPLIANCE_STATUS_CONFIG,
} from "@/types/asset";
import type { PaginatedResponse } from "@/types";
import { assetsApi } from "@/api/assets";
import {
  ErrorAlert,
  Pagination,
  TableSkeleton,
  InfoCard,
  CardSkeleton,
} from "@/components/ui";

const STATUS_OPTIONS: AssetStatus[] = ["ACTIVE", "PENDING", "SUSPENDED", "CLOSED"];
const TYPE_OPTIONS: AssetType[] = ["BOND", "EQUITY", "FUND", "REAL_ESTATE", "OTHER"];

const GridIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const ListIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
  </svg>
);

export function AssetListPage() {
  const navigate = useNavigate();
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [assets, setAssets] = useState<PaginatedResponse<AssetListItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<AssetStatus[]>([]);
  const [typeFilter, setTypeFilter] = useState<AssetType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState<"card" | "table">("card");
  const pageSize = 20;

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await assetsApi.list({
        status: statusFilter.length > 0 ? statusFilter : undefined,
        type: typeFilter.length > 0 ? typeFilter : undefined,
        search: searchQuery.trim() || undefined,
        page,
        pageSize,
      });
      setAssets(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, searchQuery, page, pageSize]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1);
      debounceRef.current = null;
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, typeFilter]);

  const handleRowClick = (item: AssetListItem) => {
    navigate(`/assets/${encodeURIComponent(item.id)}`);
  };

  const toggleStatus = (s: AssetStatus) => {
    if (statusFilter.includes(s)) {
      setStatusFilter(statusFilter.filter((x) => x !== s));
    } else {
      setStatusFilter([...statusFilter, s]);
    }
  };

  const toggleType = (t: AssetType) => {
    if (typeFilter.includes(t)) {
      setTypeFilter(typeFilter.filter((x) => x !== t));
    } else {
      setTypeFilter([...typeFilter, t]);
    }
  };

  const clearFilters = () => {
    setStatusFilter([]);
    setTypeFilter([]);
    setSearchInput("");
    setSearchQuery("");
    setPage(1);
  };

  const hasActiveFilters =
    statusFilter.length > 0 || typeFilter.length > 0 || searchInput.trim().length > 0;

  const total = assets?.pagination.total ?? 0;
  const data = assets?.data ?? [];
  const activeCount = data.filter((a) => a.status === "ACTIVE").length;
  const pendingCount = data.filter((a) => a.status === "PENDING").length;
  const closedCount = data.filter((a) => a.status === "CLOSED").length;

  const isEmpty = !loading && assets && assets.data.length === 0;

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">资产市场</h1>
        <p className="text-sm text-slate-500 mt-1">浏览所有已公示的 RWA 资产</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <InfoCard label="资产总数">{total}</InfoCard>
        <InfoCard label="在售" variant="success">{activeCount}</InfoCard>
        <InfoCard label="待上架" variant="warning">{pendingCount}</InfoCard>
        <InfoCard label="已结束">{closedCount}</InfoCard>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">状态</span>
          <div className="flex flex-wrap gap-1">
            {STATUS_OPTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => toggleStatus(s)}
                className={`px-2.5 py-1 text-xs rounded-lg border ${
                  statusFilter.includes(s)
                    ? "bg-blue-100 border-blue-300 text-blue-800"
                    : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {ASSET_STATUS_CONFIG[s].label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">类型</span>
          <div className="flex flex-wrap gap-1">
            {TYPE_OPTIONS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => toggleType(t)}
                className={`px-2.5 py-1 text-xs rounded-lg border ${
                  typeFilter.includes(t)
                    ? "bg-blue-100 border-blue-300 text-blue-800"
                    : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {ASSET_TYPE_CONFIG[t].label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="搜索资产名称、简介..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex items-center gap-1 ml-auto">
          <button
            type="button"
            onClick={() => setViewMode("card")}
            className={`p-2 rounded-lg border ${
              viewMode === "card"
                ? "bg-blue-100 border-blue-300 text-blue-800"
                : "border-slate-200 text-slate-600 hover:border-slate-300"
            }`}
            title="卡片视图"
          >
            <GridIcon />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`p-2 rounded-lg border ${
              viewMode === "table"
                ? "bg-blue-100 border-blue-300 text-blue-800"
                : "border-slate-200 text-slate-600 hover:border-slate-300"
            }`}
            title="表格视图"
          >
            <ListIcon />
          </button>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            清除筛选
          </button>
        )}
      </div>

      {error ? (
        <ErrorAlert message={error} onRetry={loadData} />
      ) : (
        <>
          {viewMode === "card" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {loading && !assets ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <CardSkeleton key={i} />
                ))
              ) : isEmpty ? (
                <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-500">
                  <svg
                    className="w-12 h-12 text-slate-300 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
                    />
                  </svg>
                  <span>{hasActiveFilters ? "未找到匹配结果，请尝试调整筛选条件" : "暂无资产"}</span>
                </div>
              ) : (
                data.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleRowClick(item)}
                    className="bg-white border border-slate-200 rounded-xl p-4 cursor-pointer hover:border-blue-300 hover:shadow-sm transition"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {ASSET_TYPE_CONFIG[item.type].label}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded ${ASSET_STATUS_CONFIG[item.status].bgColor} ${ASSET_STATUS_CONFIG[item.status].color}`}
                      >
                        {ASSET_STATUS_CONFIG[item.status].label}
                      </span>
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2">{item.name}</h3>
                    {item.summary && (
                      <p className="text-sm text-slate-500 line-clamp-2 mb-3">{item.summary}</p>
                    )}
                    <div className="border-t border-slate-100 mt-3 pt-3 space-y-1 text-xs text-slate-500">
                      <div>
                        <span className="text-slate-400">发行方：</span>
                        {item.issuerName || item.issuerDid}
                      </div>
                      <div>
                        <span className="text-slate-400">项目：</span>
                        {item.projectName}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-400">合规：</span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${COMPLIANCE_STATUS_CONFIG[item.complianceStatus].bgColor} ${COMPLIANCE_STATUS_CONFIG[item.complianceStatus].color}`}
                        >
                          {COMPLIANCE_STATUS_CONFIG[item.complianceStatus].label}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">创建时间：</span>
                        {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">资产名称</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">类型</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">状态</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">发行方</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">所属项目</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">合规</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">创建时间</th>
                  </tr>
                </thead>
                {loading && !assets ? (
                  <TableSkeleton rows={5} columns={7} />
                ) : isEmpty ? (
                  <tbody>
                    <tr>
                      <td colSpan={7} className="text-center py-20 text-slate-500">
                        {hasActiveFilters ? "未找到匹配结果，请尝试调整筛选条件" : "暂无资产"}
                      </td>
                    </tr>
                  </tbody>
                ) : (
                  <tbody className="divide-y divide-slate-100">
                    {data.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => handleRowClick(item)}
                        className="cursor-pointer hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{item.name}</td>
                        <td className="px-4 py-3">
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {ASSET_TYPE_CONFIG[item.type].label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded ${ASSET_STATUS_CONFIG[item.status].bgColor} ${ASSET_STATUS_CONFIG[item.status].color}`}
                          >
                            {ASSET_STATUS_CONFIG[item.status].label}
                          </span>
                        </td>
                        <td
                          className="px-4 py-3 text-sm text-slate-600 truncate max-w-[160px]"
                          title={item.issuerName || item.issuerDid}
                        >
                          {item.issuerName || item.issuerDid}
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 truncate max-w-[140px]" title={item.projectName}>
                          {item.projectName}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs px-2 py-0.5 rounded ${COMPLIANCE_STATUS_CONFIG[item.complianceStatus].bgColor} ${COMPLIANCE_STATUS_CONFIG[item.complianceStatus].color}`}
                          >
                            {COMPLIANCE_STATUS_CONFIG[item.complianceStatus].label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">
                          {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                )}
              </table>
            </div>
          )}

          {assets && assets.pagination.total > 0 && (
            <Pagination
              currentPage={page}
              totalItems={assets.pagination.total}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
