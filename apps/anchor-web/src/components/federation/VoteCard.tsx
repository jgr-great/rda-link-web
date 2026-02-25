import { Link } from "react-router-dom";
import type { GovernanceVote } from "@/types/node";
import { VOTE_TYPE_CONFIG, VOTE_STATUS_CONFIG } from "@/constants/nodes";
import { formatRelativeTime } from "@/lib/format";
import { VoteProgress } from "./VoteProgress";

interface VoteCardProps {
  vote: GovernanceVote;
  className?: string;
}

export function VoteCard({ vote, className = "" }: VoteCardProps) {
  const typeConfig = VOTE_TYPE_CONFIG[vote.type];
  const statusConfig = VOTE_STATUS_CONFIG[vote.status];
  const isActive = vote.status === "VOTING";

  return (
    <Link
      to={`/federation/votes/${vote.id}`}
      className={`block bg-white border rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all ${
        isActive ? "border-blue-200" : "border-slate-200"
      } ${className}`}
    >
      <div className="flex items-start gap-3 mb-3">
        <span className="text-2xl">{typeConfig.icon}</span>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-slate-900 truncate">{vote.title}</h3>
          <div className="flex items-center gap-2 mt-1 text-sm">
            <span className="text-slate-500">类型: {typeConfig.label}</span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-500">发起人: {vote.proposerName}</span>
          </div>
        </div>
        <span
          className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusConfig.bgColor} ${statusConfig.color}`}
        >
          {statusConfig.label}
        </span>
      </div>

      {isActive && (
        <div className="mb-3">
          <VoteProgress
            current={vote.currentApprovals}
            required={vote.requiredApprovals}
            total={vote.votes.length}
          />
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>
          {isActive
            ? `截止: ${new Date(vote.expiresAt).toLocaleDateString("zh-CN")} (剩余 ${getRemainingDays(vote.expiresAt)} 天)`
            : `创建于 ${formatRelativeTime(vote.createdAt)}`}
        </span>
        <span className="text-blue-600 hover:text-blue-700">查看详情 →</span>
      </div>
    </Link>
  );
}

function getRemainingDays(expiresAt: string): number {
  const remaining = new Date(expiresAt).getTime() - Date.now();
  return Math.max(0, Math.ceil(remaining / (24 * 60 * 60 * 1000)));
}
