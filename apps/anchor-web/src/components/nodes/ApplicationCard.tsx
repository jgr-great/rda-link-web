import { Link } from "react-router-dom";
import type { NodeApplication } from "@/types/node";
import { APPLICATION_STATUS_CONFIG, NODE_ROLE_CONFIG } from "@/constants/nodes";
import { formatRelativeTime } from "@/lib/format";

interface ApplicationCardProps {
  application: NodeApplication;
  className?: string;
}

export function ApplicationCard({
  application,
  className = "",
}: ApplicationCardProps) {
  const statusConfig = APPLICATION_STATUS_CONFIG[application.status];
  const roleConfig = NODE_ROLE_CONFIG[application.technical.expectedRole];

  return (
    <Link
      to={`/nodes/applications/${application.id}`}
      className={`block bg-white border border-slate-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-slate-900 truncate">
            {application.applicant.legalName}
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            申请角色:{" "}
            <span className={roleConfig.color}>{roleConfig.label}</span>
          </p>
        </div>
        <span
          className={`px-2.5 py-1 text-xs font-medium rounded-full ${statusConfig.bgColor} ${statusConfig.color}`}
        >
          {statusConfig.label}
        </span>
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <span>提交于 {formatRelativeTime(application.submittedAt)}</span>
        <span>投票: {application.votes.filter((v) => v.approve).length}/3</span>
      </div>

      {application.status === "VOTING" && (
        <div className="mt-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-500 rounded-full"
                style={{
                  width: `${(application.votes.filter((v) => v.approve).length / 3) * 100}%`,
                }}
              />
            </div>
            <span className="text-xs text-slate-500">
              {application.votes.filter((v) => v.approve).length}/3
            </span>
          </div>
        </div>
      )}
    </Link>
  );
}

// Table row variant
interface ApplicationTableRowProps {
  application: NodeApplication;
  onClick?: () => void;
}

export function ApplicationTableRow({
  application,
  onClick,
}: ApplicationTableRowProps) {
  const statusConfig = APPLICATION_STATUS_CONFIG[application.status];
  const roleConfig = NODE_ROLE_CONFIG[application.technical.expectedRole];

  return (
    <tr
      onClick={onClick}
      className="hover:bg-slate-50 cursor-pointer transition-colors"
    >
      <td className="px-4 py-3">
        <div className="font-medium text-slate-900">
          {application.applicant.legalName}
        </div>
      </td>
      <td className="px-4 py-3">
        <span
          className={`px-2 py-0.5 text-xs font-medium rounded-full ${roleConfig.bgColor} ${roleConfig.color}`}
        >
          {roleConfig.label}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-slate-500">
        {new Date(application.submittedAt).toLocaleDateString("zh-CN")}
      </td>
      <td className="px-4 py-3">
        <span
          className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusConfig.bgColor} ${statusConfig.color}`}
        >
          {statusConfig.label}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-slate-500">
        {application.votes.filter((v) => v.approve).length}/3
      </td>
    </tr>
  );
}
