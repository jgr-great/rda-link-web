/**
 * 信息卡片组件
 */

import type { ReactNode } from "react";

interface InfoCardProps {
  label: string;
  variant?: "default" | "primary" | "success" | "warning";
  className?: string;
  children: ReactNode;
}

const variantClasses = {
  default: "bg-slate-50",
  primary: "bg-blue-50",
  success: "bg-green-50",
  warning: "bg-amber-50",
};

export function InfoCard({
  label,
  variant = "default",
  className = "",
  children,
}: InfoCardProps) {
  return (
    <div
      className={`${variantClasses[variant]} rounded-xl p-4 text-left ${className}`}
    >
      <div className="text-sm text-slate-500 mb-1">{label}</div>
      {children}
    </div>
  );
}
