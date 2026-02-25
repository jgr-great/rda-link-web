import type { NodeRole } from "@/types/node";
import { NODE_ROLE_CONFIG } from "@/constants/nodes";

interface NodeRoleBadgeProps {
  role: NodeRole;
  size?: "sm" | "md";
  className?: string;
}

export function NodeRoleBadge({
  role,
  size = "md",
  className = "",
}: NodeRoleBadgeProps) {
  const config = NODE_ROLE_CONFIG[role];

  const sizeClasses =
    size === "sm" ? "px-2 py-0.5 text-xs" : "px-2.5 py-1 text-sm";

  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${config.bgColor} ${config.color} ${sizeClasses} ${className}`}
      title={config.description}
    >
      {config.label}
    </span>
  );
}
