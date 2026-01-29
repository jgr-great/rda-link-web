import { Link } from "react-router-dom";
import type { OrganizationNode } from "@/types/node";
import { NodeStatusBadge } from "./NodeStatusBadge";
import { NodeRoleBadge } from "./NodeRoleBadge";
import { formatRelativeTime, truncateDID } from "@/lib/format";

interface NodeCardProps {
  node: OrganizationNode;
  className?: string;
}

export function NodeCard({ node, className = "" }: NodeCardProps) {
  return (
    <Link
      to={`/nodes/${encodeURIComponent(node.did)}`}
      className={`block bg-white border border-slate-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-slate-900 truncate">{node.name}</h3>
          <p className="text-sm text-slate-500 font-mono truncate mt-0.5">
            {truncateDID(node.did)}
          </p>
        </div>
        <NodeStatusBadge status={node.status} size="sm" />
      </div>

      <div className="flex items-center gap-2 mb-3">
        <NodeRoleBadge role={node.role} size="sm" />
        <span className="text-xs text-slate-400">|</span>
        <span className="text-xs text-slate-500">{node.jurisdiction}</span>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>{node.subdomain}</span>
        {node.lastHeartbeat && (
          <span>心跳: {formatRelativeTime(node.lastHeartbeat)}</span>
        )}
      </div>
    </Link>
  );
}

// Table row variant for list view
interface NodeTableRowProps {
  node: OrganizationNode;
  onClick?: () => void;
}

export function NodeTableRow({ node, onClick }: NodeTableRowProps) {
  return (
    <tr
      onClick={onClick}
      className="hover:bg-slate-50 cursor-pointer transition-colors"
    >
      <td className="px-4 py-3">
        <div>
          <div className="font-medium text-slate-900">{node.name}</div>
          <div className="text-sm text-slate-500 font-mono">
            {truncateDID(node.did)}
          </div>
        </div>
      </td>
      <td className="px-4 py-3">
        <NodeRoleBadge role={node.role} size="sm" />
      </td>
      <td className="px-4 py-3">
        <NodeStatusBadge status={node.status} size="sm" />
      </td>
      <td className="px-4 py-3 text-sm text-slate-500">{node.subdomain}</td>
      <td className="px-4 py-3 text-sm text-slate-500">
        {node.approvedAt
          ? new Date(node.approvedAt).toLocaleDateString("zh-CN")
          : "-"}
      </td>
      <td className="px-4 py-3 text-sm text-slate-500">
        {node.lastHeartbeat ? formatRelativeTime(node.lastHeartbeat) : "-"}
      </td>
    </tr>
  );
}
