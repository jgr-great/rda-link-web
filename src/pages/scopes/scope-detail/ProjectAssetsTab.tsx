import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { AssetListItem, AssetStatus, AssetType, AssetRegistrationListItem, AssetRegistrationStatus } from "@/types/asset";
import {
  ASSET_STATUS_CONFIG,
  ASSET_TYPE_CONFIG,
  COMPLIANCE_STATUS_CONFIG,
  ASSET_REGISTRATION_STATUS_CONFIG,
} from "@/types/asset";
import type { PaginatedResponse } from "@/types";
import { assetsApi } from "@/api/assets";
import { ErrorAlert, Pagination, InfoCard } from "@/components/ui";
import { CardSkeleton, TableSkeleton } from "@/components/ui/Skeleton";

interface ProjectAssetsTabProps {
  scopeId: string;
  scopeName: string;
}

type SubTab = "published" | "registrations";

const STATUS_OPTIONS: AssetStatus[] = ["ACTIVE", "PENDING", "SUSPENDED", "CLOSED"];
const TYPE_OPTIONS: AssetType[] = ["BOND", "EQUITY", "FUND", "REAL_ESTATE", "OTHER"];

export function ProjectAssetsTab({ scopeId, scopeName }: ProjectAssetsTabProps) {
  const navigate = useNavigate();
  const [subTab, setSubTab] = useState<SubTab>("published");

  const [assets, setAssets] = useState<PaginatedResponse<AssetListItem> | null>(null);
  const [registrations, setRegistrations] = useState<PaginatedResponse<AssetRegistrationListItem> | null>(null);
  const [loadingAssets, setLoadingAssets] = useState(true);
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<AssetStatus[]>([]);
  const [typeFilter, setTypeFilter] = useState<AssetType[]>([]);
  const [regStatusFilter, setRegStatusFilter] = useState<AssetRegistrationStatus[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const loadAssets = useCallback(async () => {
    try {
      setLoadingAssets(true);
      setError(null);
      const res = await assetsApi.list({
        projectId: scopeId,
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
      setLoadingAssets(false);
    }
  }, [scopeId, statusFilter, typeFilter, searchQuery, page, pageSize]);

  const loadRegistrations = useCallback(async () => {
    try {
      setLoadingRegs(true);
      setError(null);
      const res = await assetsApi.listRegistrations({
        projectId: scopeId,
        status: regStatusFilter.length > 0 ? regStatusFilter : undefined,
        search: searchQuery.trim() || undefined,
        page,
        pageSize,
      });
      setRegistrations(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoadingRegs(false);
    }
  }, [scopeId, regStatusFilter, searchQuery, page, pageSize]);

  useEffect(() => {
    if (subTab === "published") {
      loadAssets();
    } else {
      loadRegistrations();
    }
  }, [subTab, loadAssets, loadRegistrations]);

  useEffect(() => {
    setPage(1);
  }, [statusFilter, typeFilter, regStatusFilter, searchQuery, subTab]);

  const handleSubTabChange = (tab: SubTab) => {
    setSubTab(tab);
    setSearchQuery("");
    setStatusFilter([]);
    setTypeFilter([]);
    setRegStatusFilter([]);
    setPage(1);
  };

  const stats = useMemo(() => {
    const data = assets?.data || [];
    return {
      total: assets?.pagination.total ?? 0,
      active: data.filter((a) => a.status === "ACTIVE").length,
      pending: data.filter((a) => a.status === "PENDING").length,
      registrations: registrations?.pagination.total ?? 0,
    };
  }, [assets, registrations]);

  useEffect(() => {
    if (subTab === "published" && !registrations) {
      assetsApi
        .listRegistrations({ projectId: scopeId, pageSize: 1 })
        .then((res) => setRegistrations(res))
        .catch(() => {});
    }
  }, [scopeId, subTab, registrations]);

  const toggleStatus = (s: AssetStatus) => {
    setStatusFilter((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const toggleType = (t: AssetType) => {
    setTypeFilter((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const toggleRegStatus = (s: AssetRegistrationStatus) => {
    setRegStatusFilter((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  };

  const REG_STATUS_OPTIONS: AssetRegistrationStatus[] = [
    "DRAFT", "PENDING_ENDORSEMENT", "IN_REVIEW", "ADDITIONAL_INFO",
    "FILES_LOCKED", "ANCHORING", "READY", "ACTIVE",
  ];

  return (
    <div className="space-y-6">
      {/* 统计摘要 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <InfoCard label="资产总数" variant="default">
          <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
        </InfoCard>
        <InfoCard label="在售" variant="success">
          <div className="text-2xl font-bold text-green-700">{stats.active}</div>
        </InfoCard>
        <InfoCard label="待上架" variant="warning">
          <div className="text-2xl font-bold text-amber-700">{stats.pending}</div>
        </InfoCard>
        <InfoCard label="登记中" variant="primary">
          <div className="text-2xl font-bold text-blue-700">{stats.registrations}</div>
        </InfoCard>
      </div>

      {/* 子标签切换 */}
      <div className="border-b border-slate-200">
        <div className="flex gap-6">
          <button
            onClick={() => handleSubTabChange("published")}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              subTab === "published"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            已发布资产
          </button>
          <button
            onClick={() => handleSubTabChange("registrations")}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              subTab === "registrations"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
          >
            登记申请
          </button>
        </div>
      </div>

      {error && <ErrorAlert message={error} onRetry={subTab === "published" ? loadAssets : loadRegistrations} />}

      {/* 已发布资产 */}
      {subTab === "published" && (
        <>
          <div className="flex flex-wrap items-center gap-4">
            <input
              type="text"
              placeholder="搜索资产名称..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm w-56 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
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
          </div>

          {loadingAssets && !assets ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : assets && assets.data.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              {statusFilter.length > 0 || typeFilter.length > 0 || searchQuery.trim()
                ? "未找到匹配结果"
                : "该项目下暂无已发布资产"}
            </div>
          ) : (
            assets && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {assets.data.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/assets/${encodeURIComponent(item.id)}`)}
                    className="bg-white border border-slate-200 rounded-xl p-4 cursor-pointer hover:border-blue-300 hover:shadow-sm transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700`}>
                        {ASSET_TYPE_CONFIG[item.type].label}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded ${ASSET_STATUS_CONFIG[item.status].bgColor} ${ASSET_STATUS_CONFIG[item.status].color}`}>
                        {ASSET_STATUS_CONFIG[item.status].label}
                      </span>
                    </div>
                    <h4 className="font-semibold text-slate-900 mb-1">{item.name}</h4>
                    {item.summary && (
                      <p className="text-sm text-slate-500 line-clamp-2 mb-3">{item.summary}</p>
                    )}
                    <div className="border-t border-slate-100 pt-3 space-y-1">
                      <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>发行方：{item.issuerName || item.issuerDid}</span>
                        <span className={`px-2 py-0.5 rounded ${COMPLIANCE_STATUS_CONFIG[item.complianceStatus].bgColor} ${COMPLIANCE_STATUS_CONFIG[item.complianceStatus].color}`}>
                          {COMPLIANCE_STATUS_CONFIG[item.complianceStatus].label}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}

          {assets && assets.pagination.total > pageSize && (
            <Pagination
              currentPage={page}
              totalItems={assets.pagination.total}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          )}
        </>
      )}

      {/* 登记申请 */}
      {subTab === "registrations" && (
        <>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <input
                type="text"
                placeholder="搜索登记名称..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="px-3 py-2 border border-slate-200 rounded-lg text-sm w-56 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex flex-wrap gap-1">
                {REG_STATUS_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleRegStatus(s)}
                    className={`px-2.5 py-1 text-xs rounded-lg border ${
                      regStatusFilter.includes(s)
                        ? "bg-blue-100 border-blue-300 text-blue-800"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {ASSET_REGISTRATION_STATUS_CONFIG[s].label}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/scopes/${scopeId}/assets/register`)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              + 登记新资产
            </button>
          </div>

          {loadingRegs && !registrations ? (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">名称</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">类型</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">状态</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">文件数</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">更新时间</th>
                  </tr>
                </thead>
                <TableSkeleton rows={3} columns={5} />
              </table>
            </div>
          ) : registrations && registrations.data.length === 0 ? (
            <div className="text-center py-16 text-slate-500">
              {regStatusFilter.length > 0 || searchQuery.trim()
                ? "未找到匹配结果"
                : "暂无登记申请"}
            </div>
          ) : (
            registrations && (
              <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">名称</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">类型</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">状态</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">文件数</th>
                      <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">更新时间</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {registrations.data.map((reg) => (
                      <tr
                        key={reg.id}
                        onClick={() => navigate(`/scopes/${scopeId}/assets/register/${reg.id}`)}
                        className="cursor-pointer hover:bg-slate-50"
                      >
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">{reg.name}</td>
                        <td className="px-4 py-3">
                          <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                            {ASSET_TYPE_CONFIG[reg.type].label}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded ${ASSET_REGISTRATION_STATUS_CONFIG[reg.status].bgColor} ${ASSET_REGISTRATION_STATUS_CONFIG[reg.status].color}`}>
                            {ASSET_REGISTRATION_STATUS_CONFIG[reg.status].label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-slate-600">{reg.filesCount}</td>
                        <td className="px-4 py-3 text-sm text-slate-500">
                          {new Date(reg.updatedAt).toLocaleDateString("zh-CN")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          )}

          {registrations && registrations.pagination.total > pageSize && (
            <Pagination
              currentPage={page}
              totalItems={registrations.pagination.total}
              pageSize={pageSize}
              onPageChange={setPage}
            />
          )}
        </>
      )}
    </div>
  );
}
