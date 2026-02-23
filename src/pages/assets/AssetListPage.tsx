import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { AssetListItem, AssetStatus, AssetType } from "@/types/asset";
import {
  ASSET_STATUS_CONFIG,
  ASSET_TYPE_CONFIG,
  COMPLIANCE_STATUS_CONFIG,
} from "@/types/asset";
import type { PaginatedResponse } from "@/types";
import { assetsApi } from "@/api/assets";
import { ErrorAlert, Pagination, TableSkeleton } from "@/components/ui";

const STATUS_OPTIONS: AssetStatus[] = ["ACTIVE", "PENDING", "SUSPENDED", "CLOSED"];
const TYPE_OPTIONS: AssetType[] = ["BOND", "EQUITY", "FUND", "REAL_ESTATE", "OTHER"];

export function AssetListPage() {
  const navigate = useNavigate();

  const [assets, setAssets] = useState<PaginatedResponse<AssetListItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<AssetStatus[]>([]);
  const [typeFilter, setTypeFilter] = useState<AssetType[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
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
    setPage(1);
  }, [statusFilter, typeFilter, searchQuery]);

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
    setSearchQuery("");
    setPage(1);
  };

  const hasActiveFilters = statusFilter.length > 0 || typeFilter.length > 0 || searchQuery.trim().length > 0;

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">资产</h1>
      </div>

      {/* Filters */}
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
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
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
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">资产名称</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">类型</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">状态</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">发行方</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">合规</th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">创建时间</th>
                </tr>
              </thead>
              {loading && !assets ? (
                <TableSkeleton rows={5} columns={6} />
              ) : assets && assets.data.length === 0 ? (
                <tbody>
                  <tr>
                    <td colSpan={6} className="text-center py-20 text-slate-500">
                      {hasActiveFilters ? "未找到匹配结果，请尝试调整筛选条件" : "暂无资产"}
                    </td>
                  </tr>
                </tbody>
              ) : (
                assets && (
                  <tbody className="divide-y divide-slate-100">
                    {assets.data.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => handleRowClick(item)}
                        className="cursor-pointer hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{item.name}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded ${ASSET_TYPE_CONFIG[item.type].label ? "bg-slate-100 text-slate-700" : ""}`}>
                            {ASSET_TYPE_CONFIG[item.type].label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded ${ASSET_STATUS_CONFIG[item.status].bgColor} ${ASSET_STATUS_CONFIG[item.status].color}`}>
                            {ASSET_STATUS_CONFIG[item.status].label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600 truncate max-w-[160px]" title={item.issuerName || item.issuerDid}>
                          {item.issuerName || item.issuerDid}
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded ${COMPLIANCE_STATUS_CONFIG[item.complianceStatus].bgColor} ${COMPLIANCE_STATUS_CONFIG[item.complianceStatus].color}`}>
                            {COMPLIANCE_STATUS_CONFIG[item.complianceStatus].label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-500">
                          {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                )
              )}
            </table>
          </div>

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
