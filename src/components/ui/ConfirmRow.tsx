/**
 * 确认信息行组件
 */

interface ConfirmRowProps {
  label: string;
  value: string;
  mono?: boolean;
  truncate?: boolean;
}

export function ConfirmRow({
  label,
  value,
  mono,
  truncate = true,
}: ConfirmRowProps) {
  const displayValue =
    truncate && mono && value.length > 24
      ? `${value.slice(0, 12)}...${value.slice(-8)}`
      : value;

  return (
    <div className="flex justify-between items-center py-2 border-b border-slate-100">
      <span className="text-slate-500">{label}</span>
      <span
        className={`text-slate-900 text-right ${mono ? "font-mono text-sm" : ""}`}
      >
        {displayValue}
      </span>
    </div>
  );
}
