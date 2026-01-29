import type { NodeStatus } from "@/types/node";
import { NODE_STATUS_CONFIG } from "@/constants/nodes";

interface NodeStatusBadgeProps {
  status: NodeStatus;
  size?: "sm" | "md";
  className?: string;
}

export function NodeStatusBadge({
  status,
  size = "md",
  className = "",
}: NodeStatusBadgeProps) {
  const config = NODE_STATUS_CONFIG[status];

  const sizeClasses =
    size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${config.bgColor} ${config.color} ${sizeClasses} ${className}`}
    >
      {status === "ONLINE" && (
        <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5" />
      )}
      {status === "OFFLINE" && (
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 mr-1.5" />
      )}
      {status === "SUSPENDED" && (
        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mr-1.5" />
      )}
      {config.label}
    </span>
  );
}
