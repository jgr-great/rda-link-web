import { Link } from "react-router-dom";
import type { FederationMember } from "@/types/node";
import { formatRelativeTime, truncateAddress } from "@/lib/format";

interface MemberCardProps {
  member: FederationMember;
  className?: string;
}

export function MemberCard({ member, className = "" }: MemberCardProps) {
  const isOnline = member.status === "ONLINE";
  const isSynced = member.syncStatus === "SYNCED";

  return (
    <Link
      to={`/federation/${encodeURIComponent(member.did)}`}
      className={`block bg-white border border-slate-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-medium text-slate-900">{member.name}</h3>
          <p className="text-sm text-slate-500">{member.location}</p>
        </div>
        <div className="flex items-center gap-1">
          <span
            className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-500" : "bg-gray-400"}`}
          />
          <span
            className={`text-sm ${isOnline ? "text-green-600" : "text-gray-500"}`}
          >
            {isOnline ? "在线" : "离线"}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <span className="text-slate-500">区块高度</span>
          <div className="font-mono text-slate-900">
            #{member.currentBlock.toLocaleString()}
          </div>
        </div>
        <div>
          <span className="text-slate-500">同步状态</span>
          <div className={isSynced ? "text-green-600" : "text-yellow-600"}>
            {member.syncStatus === "SYNCED"
              ? "已同步"
              : member.syncStatus === "SYNCING"
                ? "同步中"
                : "落后"}
          </div>
        </div>
        <div>
          <span className="text-slate-500">投票权重</span>
          <div className="text-slate-900">{member.votingPower}%</div>
        </div>
        <div>
          <span className="text-slate-500">可用性</span>
          <div className="text-slate-900">
            {member.availability.toFixed(2)}%
          </div>
        </div>
      </div>

      {member.lastBlockTime && (
        <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
          最后出块: {formatRelativeTime(member.lastBlockTime)}
        </div>
      )}
    </Link>
  );
}

// Table row variant
interface MemberTableRowProps {
  member: FederationMember;
  onClick?: () => void;
}

export function MemberTableRow({ member, onClick }: MemberTableRowProps) {
  const isOnline = member.status === "ONLINE";

  return (
    <tr
      onClick={onClick}
      className="hover:bg-slate-50 cursor-pointer transition-colors"
    >
      <td className="px-4 py-3">
        <div className="font-medium text-slate-900">{member.name}</div>
        <div className="text-sm text-slate-500 font-mono">
          {truncateAddress(member.address)}
        </div>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-500" : "bg-gray-400"}`}
          />
          <span
            className={`text-sm ${isOnline ? "text-green-600" : "text-gray-500"}`}
          >
            {isOnline ? "在线" : "离线"}
          </span>
        </div>
      </td>
      <td className="px-4 py-3 font-mono text-sm text-slate-900">
        #{member.currentBlock.toLocaleString()}
      </td>
      <td className="px-4 py-3 text-sm text-slate-500">
        {member.lastBlockTime ? formatRelativeTime(member.lastBlockTime) : "-"}
      </td>
      <td className="px-4 py-3 text-sm text-slate-900">
        {member.votingPower}%
      </td>
      <td className="px-4 py-3 text-sm text-slate-500">
        {new Date(member.joinedAt).toLocaleDateString("zh-CN")}
      </td>
    </tr>
  );
}
