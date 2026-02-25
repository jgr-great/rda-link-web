/**
 * Generic Card Component
 */

import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
}

const paddingClasses = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({
  title,
  action,
  children,
  className = "",
  padding = "md",
}: CardProps) {
  return (
    <div
      className={`bg-white rounded-xl border border-slate-200 ${paddingClasses[padding]} ${className}`}
    >
      {title && (
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

/**
 * Info Grid Layout
 */
interface InfoGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
}

export function InfoGrid({ children, columns = 2 }: InfoGridProps) {
  const colClasses = {
    1: "grid-cols-1",
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3",
  };

  return <div className={`grid ${colClasses[columns]} gap-4`}>{children}</div>;
}

/**
 * Info Item
 */
interface InfoItemProps {
  label: string;
  value: string | ReactNode;
  mono?: boolean;
}

export function InfoItem({ label, value, mono }: InfoItemProps) {
  return (
    <div>
      <div className="text-sm text-slate-500">{label}</div>
      <div
        className={`text-slate-900 ${mono ? "font-mono text-sm break-all" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}
