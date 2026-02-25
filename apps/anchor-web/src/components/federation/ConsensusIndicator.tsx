import type { ConsensusStatus } from "@/types/node";
import { CONSENSUS_STATUS_CONFIG } from "@/constants/nodes";

interface ConsensusIndicatorProps {
  status: ConsensusStatus;
  size?: "sm" | "md";
  className?: string;
}

export function ConsensusIndicator({
  status,
  size = "md",
  className = "",
}: ConsensusIndicatorProps) {
  const config = CONSENSUS_STATUS_CONFIG[status];

  const sizeClasses = size === "sm" ? "text-sm" : "text-lg";
  const dotSize = size === "sm" ? "w-2 h-2" : "w-2.5 h-2.5";

  const dotColor =
    status === "NORMAL"
      ? "bg-green-500"
      : status === "DEGRADED"
        ? "bg-yellow-500"
        : "bg-red-500";

  return (
    <div
      className={`flex items-center gap-2 ${className}`}
      title={config.description}
    >
      <span
        className={`${dotSize} rounded-full ${dotColor} ${status === "CRITICAL" ? "animate-pulse" : ""}`}
      />
      <span className={`font-medium ${config.color} ${sizeClasses}`}>
        {config.label}
      </span>
    </div>
  );
}
