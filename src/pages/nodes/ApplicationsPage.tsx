import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { NodeApplication, ApplicationStatus } from "@/types/node";
import { nodesApi } from "@/api/nodes";
import { LoadingSpinner, ErrorAlert } from "@/components/ui";
import { ApplicationCard, ApplicationTableRow } from "@/components/nodes";

type ViewMode = "card" | "table";

export function ApplicationsPage() {
  const navigate = useNavigate();

  // State
  const [applications, setApplications] = useState<NodeApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState<ApplicationStatus | "">("");
  const [viewMode, setViewMode] = useState<ViewMode>("card");

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await nodesApi.listApplications(statusFilter || undefined);
      setApplications(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Stats
  const stats = {
    total: applications.length,
    pending: applications.filter((a) => a.status === "PENDING").length,
    voting: applications.filter((a) => a.status === "VOTING").length,
    approved: applications.filter((a) => a.status === "APPROVED").length,
    rejected: applications.filter((a) => a.status === "REJECTED").length,
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <button
          onClick={() => navigate("/nodes")}
          className="hover:text-blue-600"
        >
          节点管理
        </button>
        <span>/</span>
        <span className="text-slate-900">入网申请</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">入网申请</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode("card")}
            className={`p-2 rounded ${viewMode === "card" ? "bg-blue-100 text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
              />
            </svg>
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`p-2 rounded ${viewMode === "table" ? "bg-blue-100 text-blue-600" : "text-slate-400 hover:text-slate-600"}`}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 10h16M4 14h16M4 18h16"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <StatTab
          label="全部"
          count={stats.total}
          active={statusFilter === ""}
          onClick={() => setStatusFilter("")}
        />
        <StatTab
          label="待审核"
          count={stats.pending}
          color="blue"
          active={statusFilter === "PENDING"}
          onClick={() => setStatusFilter("PENDING")}
        />
        <StatTab
          label="投票中"
          count={stats.voting}
          color="purple"
          active={statusFilter === "VOTING"}
          onClick={() => setStatusFilter("VOTING")}
        />
        <StatTab
          label="已通过"
          count={stats.approved}
          color="green"
          active={statusFilter === "APPROVED"}
          onClick={() => setStatusFilter("APPROVED")}
        />
        <StatTab
          label="已拒绝"
          count={stats.rejected}
          color="red"
          active={statusFilter === "REJECTED"}
          onClick={() => setStatusFilter("REJECTED")}
        />
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner />
        </div>
      ) : error ? (
        <ErrorAlert message={error} onRetry={loadData} />
      ) : applications.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-lg">
          <p className="text-slate-500">暂无申请记录</p>
        </div>
      ) : viewMode === "card" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {applications.map((app) => (
            <ApplicationCard key={app.id} application={app} />
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  机构名称
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  申请角色
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  提交时间
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  状态
                </th>
                <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                  投票进度
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.map((app) => (
                <ApplicationTableRow
                  key={app.id}
                  application={app}
                  onClick={() => navigate(`/nodes/applications/${app.id}`)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

interface StatTabProps {
  label: string;
  count: number;
  color?: "blue" | "purple" | "green" | "red";
  active: boolean;
  onClick: () => void;
}

function StatTab({ label, count, color, active, onClick }: StatTabProps) {
  const colorClasses = {
    blue: "text-blue-600",
    purple: "text-purple-600",
    green: "text-green-600",
    red: "text-red-600",
  };

  return (
    <button
      onClick={onClick}
      className={`p-4 rounded-lg border text-left transition-colors ${
        active
          ? "bg-white border-blue-300 shadow-sm"
          : "bg-slate-50 border-slate-200 hover:border-slate-300"
      }`}
    >
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div
        className={`text-2xl font-semibold ${color ? colorClasses[color] : "text-slate-900"}`}
      >
        {count}
      </div>
    </button>
  );
}
