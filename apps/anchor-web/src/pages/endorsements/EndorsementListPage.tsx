import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type {
  EndorsementRequestListItem,
  EndorsementRequestStatus,
  EndorsementCategory,
} from "@/types/endorsement";
import {
  ENDORSEMENT_REQUEST_STATUS_CONFIG,
  ENDORSEMENT_CATEGORY_CONFIG,
} from "@/types/endorsement";
import type { PaginatedResponse } from "@/types";
import { endorsementsApi } from "@/api/endorsements";
import { ErrorAlert, Pagination, TableSkeleton } from "@/components/ui";
import { PrerequisiteGuard } from "@/components/did/PrerequisiteGuard";

const STATUS_OPTIONS: EndorsementRequestStatus[] = [
  "PENDING",
  "ACCEPTED",
  "IN_REVIEW",
  "ADDITIONAL_INFO",
  "COMPLETED",
  "ISSUED",
];

const CATEGORY_OPTIONS: EndorsementCategory[] = [
  "LEGAL_REVIEW",
  "FINANCIAL_AUDIT",
  "VALUATION",
  "COMPLIANCE_CHECK",
];

export function EndorsementListPage() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState<PaginatedResponse<EndorsementRequestListItem> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<EndorsementRequestStatus[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<EndorsementCategory[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await endorsementsApi.list({
        status: statusFilter.length > 0 ? statusFilter : undefined,
        category: categoryFilter.length > 0 ? categoryFilter : undefined,
        search: searchQuery.trim() || undefined,
        page,
        pageSize,
      });
      setRequests(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, searchQuery, page, pageSize]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, categoryFilter, searchQuery]);

  const handleRowClick = (item: EndorsementRequestListItem) => {
    navigate(`/endorsements/${encodeURIComponent(item.id)}`);
  };

  const toggleStatus = (s: EndorsementRequestStatus) => {
    if (statusFilter.includes(s)) {
      setStatusFilter(statusFilter.filter((x) => x !== s));
    } else {
      setStatusFilter([...statusFilter, s]);
    }
  };

  const toggleCategory = (c: EndorsementCategory) => {
    if (categoryFilter.includes(c)) {
      setCategoryFilter(categoryFilter.filter((x) => x !== c));
    } else {
      setCategoryFilter([...categoryFilter, c]);
    }
  };

  const clearFilters = () => {
    setStatusFilter([]);
    setCategoryFilter([]);
    setSearchQuery("");
    setPage(1);
  };

  const hasActiveFilters =
    statusFilter.length > 0 || categoryFilter.length > 0 || searchQuery.trim().length > 0;

  return (
    <PrerequisiteGuard requireDID={true}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-slate-900">背书管理</h1>
        </div>

        {/* Filters */}
        <div className="mb-4 space-y-3">
          <div className="flex flex-wrap items-center gap-4">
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
                    {ENDORSEMENT_REQUEST_STATUS_CONFIG[s].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-600">类型</span>
              <div className="flex flex-wrap gap-1">
                {CATEGORY_OPTIONS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCategory(c)}
                    className={`px-2.5 py-1 text-xs rounded-lg border ${
                      categoryFilter.includes(c)
                        ? "bg-blue-100 border-blue-300 text-blue-800"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {ENDORSEMENT_CATEGORY_CONFIG[c].label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="搜索资产名称、专家..."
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
        </div>

        {error ? (
          <ErrorAlert message={error} onRetry={loadData} />
        ) : (
          <>
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      关联资产
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      背书类型
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      级别
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      状态
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      专家
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      更新时间
                    </th>
                  </tr>
                </thead>
                {loading && !requests ? (
                  <TableSkeleton rows={5} columns={6} />
                ) : requests && requests.data.length === 0 ? (
                  <tbody>
                    <tr>
                      <td colSpan={6} className="text-center py-20 text-slate-500">
                        {hasActiveFilters
                          ? "未找到匹配结果，请尝试调整筛选条件"
                          : "暂无背书申请"}
                      </td>
                    </tr>
                  </tbody>
                ) : (
                  requests && (
                    <tbody className="divide-y divide-slate-100">
                      {requests.data.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => handleRowClick(item)}
                          className="cursor-pointer hover:bg-slate-50"
                        >
                          <td className="px-4 py-3">
                            <div className="text-sm font-medium text-slate-900">
                              {item.assetName}
                            </div>
                            <div className="text-xs text-slate-500 truncate max-w-[200px]">
                              {item.applicantName}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              {ENDORSEMENT_CATEGORY_CONFIG[item.category].label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {item.level === "FULL"
                              ? "完整"
                              : item.level === "STANDARD"
                                ? "标准"
                                : item.level === "PRELIMINARY"
                                  ? "预览"
                                  : "持续"}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`text-xs px-2 py-0.5 rounded ${ENDORSEMENT_REQUEST_STATUS_CONFIG[item.status].bgColor} ${ENDORSEMENT_REQUEST_STATUS_CONFIG[item.status].color}`}
                            >
                              {ENDORSEMENT_REQUEST_STATUS_CONFIG[item.status].label}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-600">
                            {item.expertName || "-"}
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-500">
                            {new Date(item.updatedAt).toLocaleDateString("zh-CN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  )
                )}
              </table>
            </div>

            {requests && requests.pagination.total > 0 && (
              <Pagination
                currentPage={page}
                totalItems={requests.pagination.total}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            )}
          </>
        )}
      </div>
    </PrerequisiteGuard>
  );
}
