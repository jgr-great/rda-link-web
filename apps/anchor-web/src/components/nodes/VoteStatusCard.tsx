import type { VoteRecord } from "@/types/node";

interface VoteStatusCardProps {
  votes: VoteRecord[];
  requiredApprovals: number;
  className?: string;
}

export function VoteStatusCard({
  votes,
  requiredApprovals,
  className = "",
}: VoteStatusCardProps) {
  const approvals = votes.filter((v) => v.approve).length;
  const progress = (approvals / requiredApprovals) * 100;

  return (
    <div
      className={`bg-white border border-slate-200 rounded-lg p-6 ${className}`}
    >
      <h3 className="font-medium text-slate-900 mb-4">投票状态</h3>

      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-slate-600">当前票数</span>
          <span className="font-medium text-slate-900">
            {approvals}/{requiredApprovals}
          </span>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
        <p className="text-xs text-slate-500 mt-1">通过阈值: 67%</p>
      </div>

      <div className="space-y-3 pt-3 border-t border-slate-100">
        {votes.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-2">暂无投票</p>
        ) : (
          votes.map((vote, index) => <VoteItem key={index} vote={vote} />)
        )}

        {/* Pending votes indicator */}
        {votes.length < requiredApprovals && (
          <div className="flex items-center gap-3 text-sm text-slate-400">
            <span className="w-6 h-6 rounded-full border-2 border-dashed border-slate-300 flex items-center justify-center">
              <span className="text-xs">?</span>
            </span>
            <span>等待其他委员投票...</span>
          </div>
        )}
      </div>
    </div>
  );
}

interface VoteItemProps {
  vote: VoteRecord;
}

function VoteItem({ vote }: VoteItemProps) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-lg flex-shrink-0">
        {vote.approve ? "✅" : "❌"}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="font-medium text-sm text-slate-900">
            {vote.voterName}
          </span>
          <span className="text-xs text-slate-400">
            {new Date(vote.votedAt).toLocaleDateString("zh-CN")}
          </span>
        </div>
        {vote.comment && (
          <p className="text-sm text-slate-500 mt-0.5">"{vote.comment}"</p>
        )}
      </div>
    </div>
  );
}
