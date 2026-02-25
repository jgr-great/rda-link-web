import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { didApi } from "@/api";
import {
  ErrorAlert,
  Pagination,
  NamespaceBadge,
  RoleBadge,
  DIDStatusBadge,
  TableSkeleton,
} from "@/components/ui";
import type { DIDListItem, DIDNamespace, DIDStatus } from "@/types";
import type { DIDDocument } from "@/types";

function documentToListItem(doc: DIDDocument): DIDListItem {
  const parts = doc.id.split(":");
  const namespace = (parts[2] as DIDNamespace) ?? "user";
  const identifier = parts.slice(3).join(":") || doc.id;
  return {
    did: doc.id,
    namespace,
    identifier,
    role: doc.natp?.role ?? "INVESTOR",
    status: (doc.natp?.kybStatus === "VERIFIED" ? "active" : "active") as DIDStatus,
    kybStatus: doc.natp?.kybStatus,
    capabilities: doc.natp?.capabilities ?? [],
    createdAt: doc.natp?.registeredAt ?? new Date().toISOString(),
    updatedAt: doc.natp?.registeredAt ?? new Date().toISOString(),
  };
}

export function DIDListPage() {
  const [search, setSearch] = useState("");
  const [namespaceFilter, setNamespaceFilter] = useState<DIDNamespace | "all">(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<DIDStatus | "all">("all");
  const [roleFilter, setRoleFilter] = useState<string>("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [list, setList] = useState<DIDListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1); // 1-indexed
  const pageSize = 20;

  const loadList = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await didApi.list({
        namespace: namespaceFilter !== "all" ? namespaceFilter : undefined,
        status:
          statusFilter !== "all"
            ? (statusFilter === "active" ? "confirmed" : undefined)
            : undefined,
        limit: pageSize,
        offset: (page - 1) * pageSize,
      });

      const items = (result.documents ?? []).map(documentToListItem);
      setList(items);
      setTotal(result.total ?? 0);
    } catch (err: any) {
      setError(err.message || "加载失败");
    } finally {
      setLoading(false);
    }
  }, [namespaceFilter, statusFilter, roleFilter, search, page]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  // 搜索防抖
  const [searchInput, setSearchInput] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">DID 管理</h1>
          <p className="text-slate-500 mt-1">查看和管理系统中的所有 DID</p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/did/resolve"
            className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
          >
            解析 DID
          </Link>
          <Link
            to="/did/create"
            className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
          >
            + 创建 DID
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
        <div className="flex flex-wrap gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[200px]">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="搜索 DID..."
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Namespace Filter */}
          <select
            value={namespaceFilter}
            onChange={(e) => {
              setNamespaceFilter(e.target.value as any);
              setPage(1);
            }}
            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">所有命名空间</option>
            <option value="main">main (联盟)</option>
            <option value="node">node (机构)</option>
            <option value="user">user (用户)</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as any);
              setPage(1);
            }}
            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">所有状态</option>
            <option value="active">活跃</option>
            <option value="deactivated">已停用</option>
          </select>

          {/* Role Filter */}
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
            className="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">所有角色</option>
            <option value="MAIN">联盟节点</option>
            <option value="ISSUER">发行机构</option>
            <option value="AUDITOR">审计机构</option>
            <option value="CUSTODIAN">托管机构</option>
            <option value="INVESTOR">投资人</option>
            <option value="EXPERT">专家</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && (
        <ErrorAlert
          message={error}
          className="mb-4"
          onRetry={() => {
            setError("");
            loadList();
          }}
        />
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">
                DID
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">
                命名空间
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">
                角色
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">
                状态
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">
                能力
              </th>
              <th className="text-left px-6 py-3 text-sm font-medium text-slate-500">
                创建时间
              </th>
              <th className="text-right px-6 py-3 text-sm font-medium text-slate-500">
                操作
              </th>
            </tr>
          </thead>
          {loading && list.length === 0 ? (
            <TableSkeleton rows={5} columns={7} />
          ) : (
            <tbody className="divide-y divide-slate-200">
              {list.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    没有找到匹配的 DID
                  </td>
                </tr>
              ) : (
                list.map((item) => (
                  <tr key={item.did} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="font-mono text-sm text-slate-900">
                        {(item.did?.length ?? 0) > 30
                          ? `${item.did.slice(0, 20)}...${item.did.slice(-8)}`
                          : item.did ?? "-"}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <NamespaceBadge namespace={item.namespace} />
                    </td>
                    <td className="px-6 py-4">
                      <RoleBadge role={item.role} />
                    </td>
                    <td className="px-6 py-4">
                      <DIDStatusBadge status={item.status} />
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-500">
                        {item.capabilities?.length || 0} 项能力
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString("zh-CN")}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        to={`/did/${encodeURIComponent(item.did)}`}
                        className="text-sm text-blue-600 hover:text-blue-700"
                      >
                        查看
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          )}
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={page}
        totalItems={total}
        pageSize={pageSize}
        onPageChange={setPage}
      />
    </div>
  );
}
