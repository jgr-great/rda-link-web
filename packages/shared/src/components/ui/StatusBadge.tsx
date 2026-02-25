/**
 * Status Badge Component
 * 
 * @deprecated For new code, prefer using Badge from '@/components/ui/Badge'
 */

type BadgeVariant = "success" | "error" | "warning" | "info" | "neutral";

interface StatusBadgeProps {
  status: string;
  variant?: BadgeVariant;
  className?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  success: "bg-green-100 text-green-700",
  error: "bg-red-100 text-red-700",
  warning: "bg-amber-100 text-amber-700",
  info: "bg-blue-100 text-blue-700",
  neutral: "bg-slate-100 text-slate-700",
};

export function StatusBadge({
  status,
  variant = "neutral",
  className = "",
}: StatusBadgeProps) {
  return (
    <span
      className={`px-2 py-1 text-xs font-medium rounded ${variantClasses[variant]} ${className}`}
    >
      {status}
    </span>
  );
}

