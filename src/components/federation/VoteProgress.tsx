interface VoteProgressProps {
  current: number;
  required: number;
  total: number;
  className?: string;
}

export function VoteProgress({
  current,
  required,
  total,
  className = "",
}: VoteProgressProps) {
  const progress = (current / required) * 100;

  return (
    <div className={className}>
      <div className="flex items-center justify-between text-sm mb-1.5">
        <span className="text-slate-600">投票进度</span>
        <span className="font-medium text-slate-900">
          {current}/{required}
        </span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      <div className="flex items-center justify-between text-xs text-slate-400 mt-1">
        <span>已投票: {total} 人</span>
        <span>通过阈值: 67%</span>
      </div>
    </div>
  );
}
