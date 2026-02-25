import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import type {
  FederationStatus,
  FederationMember,
  GovernanceVote,
} from "@/types/node";
import { federationApi } from "@/api/federation";
import { ErrorAlert, CardSkeleton, TableSkeleton } from "@/components/ui";
import {
  FederationStatusCard,
  MemberCard,
  MemberTableRow,
  VoteCard,
} from "@/components/federation";

type ViewMode = "card" | "table";

export function FederationPage() {
  const navigate = useNavigate();

  // State
  const [status, setStatus] = useState<FederationStatus | null>(null);
  const [members, setMembers] = useState<FederationMember[]>([]);
  const [activeVotes, setActiveVotes] = useState<GovernanceVote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("card");

  // Load data
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [statusRes, membersRes, votesRes] = await Promise.all([
        federationApi.getStatus(),
        federationApi.listMembers(),
        federationApi.listVotes("VOTING"),
      ]);

      setStatus(statusRes);
      setMembers(membersRes);
      setActiveVotes(votesRes);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="p-6">
      {/* Error */}
      {error && (
        <ErrorAlert message={error} onRetry={loadData} className="mb-6" />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">联盟管理</h1>
        <button
          onClick={() => navigate("/federation/votes")}
          className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          治理投票
          {activeVotes.length > 0 && (
            <span className="bg-white/20 px-1.5 py-0.5 rounded text-xs">
              {activeVotes.length}
            </span>
          )}
        </button>
      </div>

      {/* Status Overview */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      ) : (
        status && <FederationStatusCard status={status} className="mb-6" />
      )}

      {/* Active Votes Section */}
      {!loading && activeVotes.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900 mb-4">
            进行中的投票
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeVotes.slice(0, 2).map((vote) => (
              <VoteCard key={vote.id} vote={vote} />
            ))}
          </div>
          {activeVotes.length > 2 && (
            <button
              onClick={() => navigate("/federation/votes")}
              className="mt-3 text-sm text-blue-600 hover:text-blue-700"
            >
              查看全部 {activeVotes.length} 个投票 →
            </button>
          )}
        </div>
      )}

      {/* Members Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">联盟成员</h2>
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

        {loading ? (
          viewMode === "card" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">成员</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">状态</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">区块高度</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">最后出块</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">投票权重</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">加入时间</th>
                  </tr>
              </thead>
              <TableSkeleton rows={4} columns={6} />
            </table>
            </div>
          )
        ) : members.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200 rounded-lg">
            <p className="text-slate-500">暂无成员数据</p>
          </div>
        ) : viewMode === "card" ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {members.map((member) => (
              <MemberCard key={member.did} member={member} />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                    成员
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                    状态
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                    区块高度
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                    最后出块
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                    投票权重
                  </th>
                  <th className="text-left px-4 py-3 text-sm font-medium text-slate-600">
                    加入时间
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {members.map((member) => (
                  <MemberTableRow
                    key={member.did}
                    member={member}
                    onClick={() =>
                      navigate(`/federation/${encodeURIComponent(member.did)}`)
                    }
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
