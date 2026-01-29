/**
 * DID 详情页面
 */

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useSignMessage } from "wagmi";
import { useAuthStore, useIsController } from "@/stores/auth";
import { didApi } from "@/api";
import { buildSigningMessage } from "@/lib/signing";
import { parseSigningError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import {
  DIDNotFound,
  DeactivateModal,
  VerificationMethodList,
  ServiceEndpointList,
  NATPInfo,
  CapabilityRow,
} from "@/components/did";
import {
  Card,
  InfoGrid,
  InfoItem,
  ErrorAlert,
  DIDStatusBadge,
} from "@/components/ui";
import type { DIDDocument, DIDListItem } from "@/types";

// ============================================================================
// 主组件
// ============================================================================

export function DIDDetailPage() {
  const { did } = useParams<{ did: string }>();
  const decodedDID = decodeURIComponent(did || "");

  const signMessage = useSignMessage();
  const isController = useIsController(decodedDID);
  const currentDID = useAuthStore((s) => s.did);
  const clearDID = useAuthStore((s) => s.clearDID);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [didInfo, setDidInfo] = useState<DIDListItem | null>(null);
  const [didDocument, setDidDocument] = useState<DIDDocument | null>(null);

  const [deactivating, setDeactivating] = useState(false);
  const [showDeactivateModal, setShowDeactivateModal] = useState(false);

  // 加载 DID 信息
  useEffect(() => {
    async function loadDID() {
      try {
        const info = await didApi.getDetail(decodedDID);
        setDidInfo(info);

        const result = await didApi.resolve(decodedDID);
        if (result.didDocument) {
          setDidDocument(result.didDocument);
        }
      } catch (err) {
        setError(parseSigningError(err));
      } finally {
        setLoading(false);
      }
    }

    if (decodedDID) {
      loadDID();
    }
  }, [decodedDID]);

  // 停用 DID
  const handleDeactivate = async (reason: "VOLUNTARY" | "KEY_COMPROMISED") => {
    setDeactivating(true);
    setError("");

    try {
      const { message, timestamp } = buildSigningMessage({
        action: "DID_DEACTIVATE",
        did: decodedDID,
        extra: { Reason: reason },
      });
      const signature = await signMessage.mutateAsync({ message });

      await didApi.deactivate(decodedDID, {
        reason,
        signature,
        signedAt: timestamp,
      });

      if (currentDID === decodedDID) {
        clearDID();
      }

      setDidInfo((prev) => (prev ? { ...prev, status: "deactivated" } : null));
      setShowDeactivateModal(false);
    } catch (err) {
      setError(parseSigningError(err));
    } finally {
      setDeactivating(false);
    }
  };

  // 加载状态
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-slate-500">加载中...</div>
      </div>
    );
  }

  // DID 不存在
  if (!didInfo) {
    return <DIDNotFound />;
  }

  const canEdit = isController || currentDID === decodedDID;
  const isDeactivated = didInfo.status === "deactivated";

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <DetailHeader
        did={decodedDID}
        status={didInfo.status}
        canEdit={canEdit}
        isDeactivated={isDeactivated}
        onDeactivate={() => setShowDeactivateModal(true)}
      />

      {error && <ErrorAlert message={error} className="mb-4" />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 主内容区 */}
        <div className="lg:col-span-2 space-y-6">
          <BasicInfoCard didInfo={didInfo} />

          {didDocument?.verificationMethod && (
            <Card
              title="验证方法"
              action={
                canEdit && !isDeactivated ? (
                  <Link
                    to={`/did/${encodeURIComponent(decodedDID)}/edit`}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    管理
                  </Link>
                ) : undefined
              }
            >
              <VerificationMethodList
                methods={didDocument.verificationMethod}
                document={didDocument}
              />
            </Card>
          )}

          {didDocument?.service && didDocument.service.length > 0 && (
            <Card title="服务端点">
              <ServiceEndpointList services={didDocument.service} />
            </Card>
          )}

          {didDocument && <RawDocumentCard document={didDocument} />}
        </div>

        {/* 侧边栏 */}
        <div className="space-y-6">
          <Card title="NATP 信息">
            <NATPInfo didInfo={didInfo} document={didDocument} />
          </Card>

          <Card
            title="能力列表"
            action={
              canEdit && !isDeactivated ? (
                <Link
                  to="/did/upgrade"
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  升级
                </Link>
              ) : undefined
            }
          >
            <CapabilitiesList capabilities={didInfo.capabilities} />
          </Card>

          {didDocument?.controller && (
            <Card title="控制者">
              <ControllerList controllers={didDocument.controller} />
            </Card>
          )}

          <Card title="版本历史">
            <Link
              to={`/did/${encodeURIComponent(decodedDID)}/history`}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              查看历史记录 →
            </Link>
          </Card>
        </div>
      </div>

      {/* 停用模态框 */}
      <DeactivateModal
        open={showDeactivateModal}
        onClose={() => setShowDeactivateModal(false)}
        onConfirm={handleDeactivate}
        loading={deactivating}
      />
    </div>
  );
}

// ============================================================================
// 子组件：页头
// ============================================================================

interface DetailHeaderProps {
  did: string;
  status: string;
  canEdit: boolean;
  isDeactivated: boolean;
  onDeactivate: () => void;
}

function DetailHeader({
  did,
  status,
  canEdit,
  isDeactivated,
  onDeactivate,
}: DetailHeaderProps) {
  return (
    <div className="flex items-start justify-between mb-6">
      <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-slate-900">DID 详情</h1>
          <DIDStatusBadge status={status} />
          {canEdit && (
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">
              我的 DID
            </span>
          )}
        </div>
        <div className="font-mono text-slate-500 break-all">{did}</div>
      </div>
      {canEdit && !isDeactivated && (
        <div className="flex gap-2">
          <Link
            to={`/did/${encodeURIComponent(did)}/edit`}
            className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
          >
            编辑
          </Link>
          <button
            onClick={onDeactivate}
            className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors"
          >
            停用
          </button>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 子组件：基本信息卡片
// ============================================================================

function BasicInfoCard({ didInfo }: { didInfo: DIDListItem }) {
  return (
    <Card title="基本信息">
      <InfoGrid>
        <InfoItem label="DID" value={didInfo.did} mono />
        <InfoItem label="命名空间" value={didInfo.namespace} />
        <InfoItem label="标识符" value={didInfo.identifier} />
        <InfoItem label="创建时间" value={formatDate(didInfo.createdAt)} />
        <InfoItem label="更新时间" value={formatDate(didInfo.updatedAt)} />
      </InfoGrid>
    </Card>
  );
}

// ============================================================================
// 子组件：原始文档卡片
// ============================================================================

function RawDocumentCard({ document }: { document: DIDDocument }) {
  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(document, null, 2));
  };

  return (
    <Card
      title="原始文档"
      action={
        <button
          onClick={handleCopy}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          复制
        </button>
      }
    >
      <pre className="p-4 bg-slate-50 rounded-lg text-xs overflow-auto max-h-96">
        {JSON.stringify(document, null, 2)}
      </pre>
    </Card>
  );
}

// ============================================================================
// 子组件：能力列表
// ============================================================================

function CapabilitiesList({ capabilities }: { capabilities?: string[] }) {
  if (!capabilities || capabilities.length === 0) {
    return <div className="text-slate-500 text-sm">无</div>;
  }

  return (
    <div className="space-y-2">
      {capabilities.map((cap) => (
        <CapabilityRow key={cap} capability={cap as any} unlocked />
      ))}
    </div>
  );
}

// ============================================================================
// 子组件：控制者列表
// ============================================================================

function ControllerList({ controllers }: { controllers: string[] }) {
  return (
    <div className="space-y-2">
      {controllers.map((ctrl) => (
        <div key={ctrl} className="font-mono text-sm text-slate-600 break-all">
          {ctrl}
        </div>
      ))}
    </div>
  );
}
