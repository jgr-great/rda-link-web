import type { FederationStatus } from "@/types/node";
import { ConsensusIndicator } from "./ConsensusIndicator";
import { formatRelativeTime } from "@/lib/format";

interface FederationStatusCardProps {
  status: FederationStatus;
  className?: string;
}

export function FederationStatusCard({
  status,
  className = "",
}: FederationStatusCardProps) {
  return (
    <div className={`grid grid-cols-2 md:grid-cols-5 gap-4 ${className}`}>
      <StatCard label="联盟成员" value={status.totalMembers} icon="👥" />
      <StatCard
        label="在线成员"
        value={status.onlineMembers}
        icon="🟢"
        subtext={`${Math.round((status.onlineMembers / status.totalMembers) * 100)}%`}
      />
      <div className="bg-white border border-slate-200 rounded-lg p-4">
        <div className="text-xs text-slate-500 mb-1">共识状态</div>
        <ConsensusIndicator status={status.consensusStatus} />
      </div>
      <StatCard
        label="最新区块"
        value={`#${status.latestBlock.toLocaleString()}`}
        subtext={formatRelativeTime(status.latestBlockTime)}
      />
      <StatCard
        label="待处理投票"
        value={status.pendingVotes}
        icon="🗳️"
        highlight={status.pendingVotes > 0}
      />
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: string;
  subtext?: string;
  highlight?: boolean;
}

function StatCard({ label, value, icon, subtext, highlight }: StatCardProps) {
  return (
    <div
      className={`bg-white border rounded-lg p-4 ${highlight ? "border-blue-300" : "border-slate-200"}`}
    >
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className="flex items-center gap-2">
        {icon && <span className="text-lg">{icon}</span>}
        <span
          className={`text-xl font-semibold ${highlight ? "text-blue-600" : "text-slate-900"}`}
        >
          {value}
        </span>
      </div>
      {subtext && <div className="text-xs text-slate-400 mt-1">{subtext}</div>}
    </div>
  );
}
