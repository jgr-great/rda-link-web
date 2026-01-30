import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type { GovernanceVote, VoteStatus } from "@/types/node";
import { federationApi } from "@/api/federation";
import { ErrorAlert, CardSkeleton } from "@/components/ui";
import { VoteCard } from "@/components/federation";

export function VotesPage() {
  const navigate = useNavigate();

  // State
  const [votes, setVotes] = useState<GovernanceVote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<VoteStatus | "">("");

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await federationApi.listVotes(statusFilter || undefined);
      setVotes(res);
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
    total: votes.length,
    voting: votes.filter((v) => v.status === "VOTING").length,
    approved: votes.filter((v) => v.status === "APPROVED").length,
    rejected: votes.filter((v) => v.status === "REJECTED").length,
    expired: votes.filter((v) => v.status === "EXPIRED").length,
  };

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <button
          onClick={() => navigate("/federation")}
          className="hover:text-blue-600"
        >
          联盟管理
        </button>
        <span>/</span>
        <span className="text-slate-900">治理投票</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">治理投票</h1>
      </div>

      {/* Status Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <StatusTab
          label="全部"
          count={stats.total}
          active={statusFilter === ""}
          onClick={() => setStatusFilter("")}
        />
        <StatusTab
          label="进行中"
          count={stats.voting}
          color="blue"
          active={statusFilter === "VOTING"}
          onClick={() => setStatusFilter("VOTING")}
        />
        <StatusTab
          label="已通过"
          count={stats.approved}
          color="green"
          active={statusFilter === "APPROVED"}
          onClick={() => setStatusFilter("APPROVED")}
        />
        <StatusTab
          label="已拒绝"
          count={stats.rejected}
          color="red"
          active={statusFilter === "REJECTED"}
          onClick={() => setStatusFilter("REJECTED")}
        />
        <StatusTab
          label="已过期"
          count={stats.expired}
          color="gray"
          active={statusFilter === "EXPIRED"}
          onClick={() => setStatusFilter("EXPIRED")}
        />
      </div>

      {/* Error */}
      {error && (
        <ErrorAlert message={error} onRetry={loadData} className="mb-6" />
      )}

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : votes.length === 0 ? (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-lg">
          <p className="text-slate-500">暂无投票记录</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {votes.map((vote) => (
            <VoteCard key={vote.id} vote={vote} />
          ))}
        </div>
      )}
    </div>
  );
}

interface StatusTabProps {
  label: string;
  count: number;
  color?: "blue" | "green" | "red" | "gray";
  active: boolean;
  onClick: () => void;
}

function StatusTab({ label, count, color, active, onClick }: StatusTabProps) {
  const colorClasses = {
    blue: "text-blue-600",
    green: "text-green-600",
    red: "text-red-600",
    gray: "text-gray-600",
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
