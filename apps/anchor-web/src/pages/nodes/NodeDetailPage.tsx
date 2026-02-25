import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import type { OrganizationNode, NodeEvent } from "@/types/node";
import type { AssetListItem } from "@/types/asset";
import { ASSET_STATUS_CONFIG } from "@/types/asset";
import { nodesApi } from "@/api/nodes";
import { assetsApi } from "@/api/assets";
import { LoadingSpinner, ErrorAlert, Card } from "@/components/ui";
import {
  NodeStatusBadge,
  NodeRoleBadge,
  NodeMetricsCard,
  NodeTimeline,
  KYBDocumentList,
  SuspendModal,
  ResumeModal,
  DeactivateModal,
} from "@/components/nodes";
import { useAuthStore } from "@/stores/auth";

export function NodeDetailPage() {
  const { did } = useParams<{ did: string }>();
  const navigate = useNavigate();
  const { currentRole } = useAuthStore();
  const isAdmin = currentRole === "admin";

  const [node, setNode] = useState<OrganizationNode | null>(null);
  const [events, setEvents] = useState<NodeEvent[]>([]);
  const [recentAssets, setRecentAssets] = useState<AssetListItem[]>([]);
  const [assetCount, setAssetCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [showSuspend, setShowSuspend] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const [showDeactivate, setShowDeactivate] = useState(false);

  // Load data
  const loadData = useCallback(async () => {
    if (!did) return;

    try {
      setLoading(true);
      setError(null);

      const [nodeRes, eventsRes, assetsRes] = await Promise.all([
        nodesApi.getDetail(did),
        nodesApi.getEvents(did),
        assetsApi.list({ issuer: did, pageSize: 3 }).catch(() => null),
      ]);

      setNode(nodeRes);
      setEvents(eventsRes);
      if (assetsRes) {
        setRecentAssets(assetsRes.data);
        setAssetCount(assetsRes.pagination.total);
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [did]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handlers
  const handleSuspend = async (reason: string) => {
    if (!node) return;
    try {
      await nodesApi.suspend(node.did, {
        reason,
        signature: "mock-signature",
        signedAt: Date.now(),
      });
      setShowSuspend(false);
      await loadData();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? (err as { message: string }).message
          : err instanceof Error
            ? err.message
            : "操作失败";
      throw new Error(msg);
    }
  };

  const handleResume = async () => {
    if (!node) return;
    try {
      await nodesApi.resume(node.did, {
        signature: "mock-signature",
        signedAt: Date.now(),
      });
      setShowResume(false);
      await loadData();
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? (err as { message: string }).message
          : err instanceof Error
            ? err.message
            : "操作失败";
      throw new Error(msg);
    }
  };

  const handleDeactivate = async (reason: string, details: string) => {
    if (!node) return;
    try {
      await nodesApi.deactivate(node.did, {
        reason: reason as any,
        details,
        signature: "mock-signature",
        signedAt: Date.now(),
      });
      setShowDeactivate(false);
      await loadData();
      navigate("/nodes");
    } catch (err) {
      const msg =
        err && typeof err === "object" && "message" in err
          ? (err as { message: string }).message
          : err instanceof Error
            ? err.message
            : "操作失败";
      throw new Error(msg);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !node) {
    return (
      <div className="p-6">
        <ErrorAlert message={error || "节点不存在"} onRetry={loadData} />
      </div>
    );
  }

  const canSuspend = isAdmin && node.status === "ONLINE";
  const canResume = isAdmin && node.status === "SUSPENDED";
  const canDeactivate = isAdmin && node.status !== "DEACTIVATED";

  return (
    <div className="p-6">
      <nav className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <Link to="/nodes" className="hover:text-blue-600">
          节点管理
        </Link>
        <span>/</span>
        <span className="text-slate-900">{node.name}</span>
      </nav>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{node.name}</h1>
            <NodeStatusBadge status={node.status} />
          </div>
          <p className="text-slate-500 font-mono text-sm mt-1">{node.did}</p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2">
            {canSuspend && (
              <button
                onClick={() => setShowSuspend(true)}
                className="px-4 py-2 text-orange-600 border border-orange-300 rounded-lg text-sm font-medium hover:bg-orange-50"
              >
                暂停服务
              </button>
            )}
            {canResume && (
              <button
                onClick={() => setShowResume(true)}
                className="px-4 py-2 text-green-600 border border-green-300 rounded-lg text-sm font-medium hover:bg-green-50"
              >
                恢复服务
              </button>
            )}
            {canDeactivate && (
              <button
                onClick={() => setShowDeactivate(true)}
                className="px-4 py-2 text-red-600 border border-red-300 rounded-lg text-sm font-medium hover:bg-red-50"
              >
                强制退网
              </button>
            )}
          </div>
        )}
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Basic Info */}
        <Card title="基本信息">
          <dl className="space-y-3 text-sm">
            <InfoRow label="英文名称" value={node.nameEn || "-"} />
            <InfoRow label="节点角色">
              <NodeRoleBadge role={node.role} size="sm" />
            </InfoRow>
            <InfoRow label="注册编号" value={node.registrationNumber} />
            <InfoRow label="法律管辖" value={node.jurisdiction} />
            <InfoRow label="地址" value={node.address} />
          </dl>
        </Card>

        {/* Contact Info */}
        <Card title="联系人">
          <dl className="space-y-3 text-sm">
            <InfoRow label="姓名" value={node.contact.name} />
            <InfoRow label="职位" value={node.contact.title} />
            <InfoRow label="邮箱" value={node.contact.email} />
            <InfoRow label="电话" value={node.contact.phone} />
          </dl>
        </Card>

        {/* Technical Info */}
        <Card title="技术信息">
          <dl className="space-y-3 text-sm">
            <InfoRow label="域名" value={node.subdomain} />
            <InfoRow label="VPN IP" value={node.vpnIp || "-"} />
            <InfoRow label="部署环境" value={node.technical.deploymentEnv} />
            <InfoRow
              label="Sidecar 版本"
              value={node.technical.sidecarVersion || "-"}
            />
            <InfoRow
              label="Audit Agent 版本"
              value={node.technical.auditAgentVersion || "-"}
            />
            <InfoRow
              label="入网时间"
              value={
                node.approvedAt
                  ? new Date(node.approvedAt).toLocaleString("zh-CN")
                  : "-"
              }
            />
          </dl>
        </Card>

        {/* Metrics */}
        {node.metrics ? (
          <NodeMetricsCard
            metrics={node.metrics}
            lastHeartbeat={node.lastHeartbeat}
          />
        ) : (
          <Card title="运行状态">
            <p className="text-sm text-slate-500 text-center py-8">
              节点离线，无运行数据
            </p>
          </Card>
        )}

        {/* 资产概况 */}
        <Card title="资产概况">
          <div className="mb-4">
            <span className="text-2xl font-bold text-slate-900">{assetCount}</span>
            <span className="text-sm text-slate-500 ml-1">个资产</span>
          </div>
          {recentAssets.length > 0 ? (
            <>
              <div className="text-xs text-slate-500 mb-2">最近发行</div>
              <div className="divide-y divide-slate-100">
                {recentAssets.map((a) => (
                  <Link
                    key={a.id}
                    to={`/assets/${encodeURIComponent(a.id)}`}
                    className="flex items-center justify-between py-2 hover:bg-slate-50 rounded transition-colors block"
                  >
                    <span className="text-sm text-slate-900 truncate">{a.name}</span>
                    <span className={`text-xs px-2 py-0.5 rounded shrink-0 ml-2 ${ASSET_STATUS_CONFIG[a.status].bgColor} ${ASSET_STATUS_CONFIG[a.status].color}`}>
                      {ASSET_STATUS_CONFIG[a.status].label}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">暂无已发行资产</p>
          )}
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-1">
            <Link
              to={`/assets?issuer=${encodeURIComponent(node.did)}`}
              className="text-sm text-blue-600 hover:underline"
            >
              查看全部资产
            </Link>
            <Link
              to={`/assets/issuer/${encodeURIComponent(node.did)}`}
              className="text-sm text-blue-600 hover:underline"
            >
              查看资产清单 (Manifest)
            </Link>
          </div>
        </Card>
      </div>

      {/* Timeline & KYB */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <NodeTimeline events={events} />
        <KYBDocumentList documents={[]} />
      </div>

      {/* Modals */}
      <SuspendModal
        isOpen={showSuspend}
        onClose={() => setShowSuspend(false)}
        onConfirm={handleSuspend}
        nodeName={node.name}
        nodeDid={node.did}
      />
      <ResumeModal
        isOpen={showResume}
        onClose={() => setShowResume(false)}
        onConfirm={handleResume}
        nodeName={node.name}
        nodeDid={node.did}
      />
      <DeactivateModal
        isOpen={showDeactivate}
        onClose={() => setShowDeactivate(false)}
        onConfirm={handleDeactivate}
        nodeName={node.name}
        nodeDid={node.did}
      />
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value?: string;
  children?: React.ReactNode;
}

function InfoRow({ label, value, children }: InfoRowProps) {
  return (
    <div className="flex">
      <dt className="w-28 flex-shrink-0 text-slate-500">{label}</dt>
      <dd className="text-slate-900">{children || value}</dd>
    </div>
  );
}
