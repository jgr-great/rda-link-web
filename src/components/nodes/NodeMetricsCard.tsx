import type { NodeMetrics } from "@/types/node";
import { Card } from "@/components/ui";

interface NodeMetricsCardProps {
  metrics: NodeMetrics;
  lastHeartbeat?: string;
  className?: string;
}

export function NodeMetricsCard({
  metrics,
  lastHeartbeat,
  className = "",
}: NodeMetricsCardProps) {
  return (
    <Card title="运行状态" className={className}>
      <div className="space-y-4">
        {/* Connection Status */}
        <div className="grid grid-cols-3 gap-4">
          <StatusIndicator
            label="VPN"
            status={metrics.vpnStatus === "CONNECTED" ? "healthy" : "unhealthy"}
            text={metrics.vpnStatus === "CONNECTED" ? "已连接" : "未连接"}
          />
          <StatusIndicator
            label="Sidecar"
            status={
              metrics.sidecarStatus === "HEALTHY" ? "healthy" : "unhealthy"
            }
            text={metrics.sidecarStatus === "HEALTHY" ? "健康" : "异常"}
          />
          <StatusIndicator
            label="Vault"
            status={metrics.vaultStatus === "HEALTHY" ? "healthy" : "unhealthy"}
            text={metrics.vaultStatus === "HEALTHY" ? "健康" : "异常"}
          />
        </div>

        {/* Resource Usage */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <UsageBar label="CPU" value={metrics.cpuUsage} />
          <UsageBar label="内存" value={metrics.memoryUsage} />
          <UsageBar label="磁盘" value={metrics.diskUsage} />
        </div>

        {/* Additional Info */}
        <div className="grid grid-cols-2 gap-4 pt-2 border-t border-slate-100 text-sm">
          <div>
            <span className="text-slate-500">活跃连接</span>
            <span className="ml-2 font-medium text-slate-900">
              {metrics.activeConnections}
            </span>
          </div>
          {lastHeartbeat && (
            <div>
              <span className="text-slate-500">最后心跳</span>
              <span className="ml-2 font-medium text-slate-900">
                {new Date(lastHeartbeat).toLocaleTimeString("zh-CN")}
              </span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

interface StatusIndicatorProps {
  label: string;
  status: "healthy" | "unhealthy";
  text: string;
}

function StatusIndicator({ label, status, text }: StatusIndicatorProps) {
  const isHealthy = status === "healthy";
  return (
    <div className="text-center">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div
        className={`flex items-center justify-center gap-1 text-sm font-medium ${isHealthy ? "text-green-600" : "text-red-600"}`}
      >
        <span
          className={`w-2 h-2 rounded-full ${isHealthy ? "bg-green-500" : "bg-red-500"}`}
        />
        {text}
      </div>
    </div>
  );
}

interface UsageBarProps {
  label: string;
  value: number;
}

function UsageBar({ label, value }: UsageBarProps) {
  const getColor = (val: number) => {
    if (val < 60) return "bg-green-500";
    if (val < 80) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="text-slate-600">{label}</span>
        <span className="font-medium text-slate-900">{value.toFixed(1)}%</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${getColor(value)}`}
          style={{ width: `${Math.min(value, 100)}%` }}
        />
      </div>
    </div>
  );
}
