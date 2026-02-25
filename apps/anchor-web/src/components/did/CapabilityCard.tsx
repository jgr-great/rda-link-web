/**
 * 能力卡片组件
 *
 * 用于展示单个 DID 能力的信息
 */

import { capabilityInfo } from "@/services/mock/data";
import type { DIDCapability } from "@/types";

// ============================================================================
// 能力徽章 - 小型展示
// ============================================================================

interface CapabilityBadgeProps {
  capability: DIDCapability;
  size?: "sm" | "md";
}

export function CapabilityBadge({
  capability,
  size = "md",
}: CapabilityBadgeProps) {
  const info = capabilityInfo[capability];
  if (!info) return null;

  const sizeClasses = {
    sm: "text-xs px-1.5 py-0.5",
    md: "text-sm px-2 py-1",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 bg-green-100 text-green-700 rounded-full ${sizeClasses[size]}`}
    >
      {info.icon} {info.name}
    </span>
  );
}

// ============================================================================
// 能力行 - 列表项展示
// ============================================================================

interface CapabilityRowProps {
  capability: DIDCapability;
  unlocked: boolean;
  showDescription?: boolean;
}

export function CapabilityRow({
  capability,
  unlocked,
  showDescription,
}: CapabilityRowProps) {
  const info = capabilityInfo[capability];
  if (!info) return null;

  return (
    <div
      className={`flex items-center gap-3 p-3 rounded-lg ${
        unlocked ? "bg-green-50" : "bg-slate-50"
      }`}
    >
      <span className="text-xl">{info.icon}</span>
      <div className="flex-1">
        <span
          className={unlocked ? "text-green-700 font-medium" : "text-slate-600"}
        >
          {info.name}
        </span>
        {showDescription && (
          <p className="text-sm text-slate-500 mt-0.5">{info.description}</p>
        )}
      </div>
      {unlocked && <span className="text-green-500">✓</span>}
    </div>
  );
}

// ============================================================================
// 能力卡片 - 完整展示
// ============================================================================

interface CapabilityCardProps {
  capability: DIDCapability;
  unlocked: boolean;
  locked?: boolean;
  className?: string;
}

export function CapabilityCard({
  capability,
  unlocked,
  locked,
  className = "",
}: CapabilityCardProps) {
  const info = capabilityInfo[capability];
  if (!info) return null;

  return (
    <div
      className={`p-4 rounded-lg border ${
        unlocked
          ? "bg-green-50 border-green-200"
          : locked
            ? "bg-slate-50 border-slate-200 opacity-60"
            : "bg-slate-50 border-slate-200"
      } ${className}`}
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{info.icon}</span>
        <div className="flex-1">
          <div className="font-medium text-slate-900">{info.name}</div>
          <div className="text-sm text-slate-500">{info.description}</div>
          <div className="text-xs text-slate-400 mt-1">{info.requirement}</div>
        </div>
        {unlocked && <span className="text-green-500 text-lg">✓</span>}
        {locked && <span className="text-slate-400">🔒</span>}
      </div>
    </div>
  );
}

// ============================================================================
// 能力预览 - 简洁展示
// ============================================================================

interface CapabilityPreviewProps {
  capability: DIDCapability;
  locked?: boolean;
}

export function CapabilityPreview({
  capability,
  locked,
}: CapabilityPreviewProps) {
  const info = capabilityInfo[capability];
  if (!info) return null;

  return (
    <div
      className={`flex items-center gap-2 p-2 rounded-lg ${
        locked ? "bg-white/50" : "bg-white"
      }`}
    >
      <span className={locked ? "opacity-50" : ""}>{info.icon}</span>
      <span
        className={`text-sm ${locked ? "text-slate-400" : "text-slate-700"}`}
      >
        {info.name}
      </span>
      {locked && <span className="text-xs text-slate-400 ml-auto">🔒</span>}
    </div>
  );
}
