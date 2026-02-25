import type { NodeEvent } from "@/types/node";
import { NODE_EVENT_CONFIG } from "@/constants/nodes";
import { formatDate } from "@/lib/format";

interface NodeTimelineProps {
  events: NodeEvent[];
  className?: string;
}

export function NodeTimeline({ events, className = "" }: NodeTimelineProps) {
  if (events.length === 0) {
    return (
      <div
        className={`bg-white border border-slate-200 rounded-lg p-6 ${className}`}
      >
        <h3 className="font-medium text-slate-900 mb-4">事件日志</h3>
        <p className="text-sm text-slate-500 text-center py-4">暂无事件记录</p>
      </div>
    );
  }

  return (
    <div
      className={`bg-white border border-slate-200 rounded-lg p-6 ${className}`}
    >
      <h3 className="font-medium text-slate-900 mb-4">事件日志</h3>
      <div className="space-y-0">
        {events.map((event, index) => (
          <TimelineItem
            key={event.id}
            event={event}
            isLast={index === events.length - 1}
          />
        ))}
      </div>
    </div>
  );
}

interface TimelineItemProps {
  event: NodeEvent;
  isLast: boolean;
}

function TimelineItem({ event, isLast }: TimelineItemProps) {
  const config = NODE_EVENT_CONFIG[event.type];

  return (
    <div className="relative flex gap-4">
      {/* Timeline Line */}
      {!isLast && (
        <div className="absolute left-4 top-8 bottom-0 w-px bg-slate-200" />
      )}

      {/* Icon */}
      <div className="relative z-10 flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-lg">
        {config.icon}
      </div>

      {/* Content */}
      <div
        className={`flex-1 pb-4 ${isLast ? "" : "border-b border-transparent"}`}
      >
        <div className="flex items-center justify-between">
          <span className={`font-medium ${config.color}`}>{config.label}</span>
          <span className="text-xs text-slate-400">
            {formatDate(event.createdAt)}
          </span>
        </div>
        <p className="text-sm text-slate-600 mt-1">{event.description}</p>
        {event.operatorName && (
          <p className="text-xs text-slate-400 mt-1">
            操作人: {event.operatorName}
          </p>
        )}
      </div>
    </div>
  );
}
