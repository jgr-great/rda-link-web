/**
 * Warning Alert Component
 */

import type { ReactNode } from "react";

interface WarningAlertProps {
  title?: string;
  children: ReactNode;
  className?: string;
}

export function WarningAlert({
  title,
  children,
  className = "",
}: WarningAlertProps) {
  return (
    <div
      className={`bg-amber-50 border border-amber-200 rounded-xl p-4 ${className}`}
    >
      <div className="flex gap-2">
        <span className="text-amber-500 flex-shrink-0">⚠️</span>
        <div className="text-sm text-amber-800">
          {title && <p className="font-medium">{title}</p>}
          <div>{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Danger Alert Component
 */
interface DangerAlertProps {
  children: ReactNode;
  className?: string;
}

export function DangerAlert({ children, className = "" }: DangerAlertProps) {
  return (
    <div
      className={`bg-red-50 border border-red-200 rounded-lg p-3 ${className}`}
    >
      <div className="text-sm text-red-700">{children}</div>
    </div>
  );
}
