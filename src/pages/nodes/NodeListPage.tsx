import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type {
  OrganizationNode,
  NodeStats,
  NodeStatus,
  NodeRole,
} from "@/types/node";
import type { PaginatedResponse } from "@/types";
import { nodesApi } from "@/api/nodes";
import { LoadingSpinner, ErrorAlert } from "@/components/ui";
import { NodeFilters, NodeTableRow } from "@/components/nodes";

export function NodeListPage() {
  const navigate = useNavigate();

  // State
  const [stats, setStats] = useState<NodeStats | null>(null);
  const [nodes, setNodes] =
    useState<PaginatedResponse<OrganizationNode> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<NodeStatus[]>([]);
  const [roleFilter, setRoleFilter] = useState<NodeRole[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 20;

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [statsRes, nodesRes] = await Promise.all([
        nodesApi.getStats(),
        nodesApi.list({
          status: statusFilter.length > 0 ? statusFilter : undefined,
          role: roleFilter.length > 0 ? roleFilter : undefined,
          search: searchQuery || undefined,
          page,
          pageSize,
        }),
      ]);

      setStats(statsRes);
      setNodes(nodesRes);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, roleFilter, searchQuery, page, pageSize]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [statusFilter, roleFilter, searchQuery]);

  // Handlers
  const handleNodeClick = (node: OrganizationNode) => {
    navigate(`/nodes/${encodeURIComponent(node.did)}`);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">节点管理</h1>
        <button
          onClick={() => navigate("/nodes/applications")}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
        >
          入网申请
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
          <StatCard label="总节点数" value={stats.total} />
          <StatCard
            label="在线"
            value={stats.online}
            bgColor="bg-green-50"
            textColor="text-green-600"
          />
          <StatCard
            label="离线"
            value={stats.offline}
            bgColor="bg-gray-50"
            textColor="text-gray-600"
          />
          <StatCard
            label="待配置"
            value={stats.pending}
            bgColor="bg-blue-50"
            textColor="text-blue-600"
          />
          <StatCard
            label="已暂停"
            value={stats.suspended}
            bgColor="bg-orange-50"
            textColor="text-orange-600"
          />
          <StatCard
            label="已退网"
            value={stats.deactivated}
            bgColor="bg-red-50"
            textColor="text-red-600"
          />
        </div>
      )}

      {/* Filters */}
      <div className="mb-4">
        <NodeFilters
          statusFilter={statusFilter}
          roleFilter={roleFilter}
          searchQuery={searchQuery}
          onStatusChange={setStatusFilter}
          onRoleChange={setRoleFilter}
          onSearchChange={setSearchQuery}
        />
      </div>

      {/* Content */}
      {loading && !nodes ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={loadData} />
      ) : nodes && nodes.data.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-lg">
          <p className="text-slate-500">暂无节点数据</p>
        </div>
      ) : (
        nodes && (
          <>
            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      节点
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      角色
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      状态
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      域名
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      入网日期
                    </th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                      心跳
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {nodes.data.map((node) => (
                    <NodeTableRow
                      key={node.did}
                      node={node}
                      onClick={() => handleNodeClick(node)}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {nodes.pagination.total > pageSize && (
              <div className="flex items-center justify-between mt-4">
                <span className="text-sm text-slate-500">
                  共 {nodes.pagination.total} 条记录
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 text-sm border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一页
                  </button>
                  <span className="text-sm text-slate-600">
                    第 {page} 页 / 共{" "}
                    {Math.ceil(nodes.pagination.total / pageSize)} 页
                  </span>
                  <button
                    onClick={() => setPage((p) => p + 1)}
                    disabled={!nodes.pagination.hasMore}
                    className="px-3 py-1.5 text-sm border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一页
                  </button>
                </div>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: number;
  bgColor?: string;
  textColor?: string;
}

function StatCard({
  label,
  value,
  bgColor = "bg-white",
  textColor = "text-slate-900",
}: StatCardProps) {
  return (
    <div className={`${bgColor} border border-slate-200 rounded-lg p-4`}>
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className={`text-2xl font-semibold ${textColor}`}>{value}</div>
    </div>
  );
}
