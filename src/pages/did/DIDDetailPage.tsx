import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useSignMessage } from "wagmi";
import { useAuthStore, useIsController } from "@/stores/auth";
import { didApi } from "@/api";
import { buildSigningMessage } from "@/lib/signing";
import { capabilityInfo } from "@/services/mock/data";
import type { DIDDocument, DIDListItem, DIDCapability } from "@/types";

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
  const [deactivateReason, setDeactivateReason] = useState<
    "VOLUNTARY" | "KEY_COMPROMISED"
  >("VOLUNTARY");

  // 加载 DID 信息
  useEffect(() => {
    async function loadDID() {
      try {
        // 获取基本信息
        const info = await didApi.getDetail(decodedDID);
        setDidInfo(info);

        // 获取完整文档
        const result = await didApi.resolve(decodedDID);
        if (result.didDocument) {
          setDidDocument(result.didDocument);
        }
      } catch (err: any) {
        setError(err.message || "加载失败");
      } finally {
        setLoading(false);
      }
    }

    if (decodedDID) {
      loadDID();
    }
  }, [decodedDID]);

  // 停用 DID
  const handleDeactivate = async () => {
    setDeactivating(true);
    setError("");

    try {
      const { message, timestamp } = buildSigningMessage({
        action: 'DID_DEACTIVATE',
        did: decodedDID,
        extra: { Reason: deactivateReason },
      });
      const signature = await signMessage.mutateAsync({ message });

      await didApi.deactivate(decodedDID, {
        reason: deactivateReason,
        signature,
        signedAt: timestamp,
      });

      // 如果是当前用户的 DID，清除 store
      if (currentDID === decodedDID) {
        clearDID();
      }

      // 刷新页面显示停用状态
      setDidInfo((prev) => (prev ? { ...prev, status: "deactivated" } : null));
      setShowDeactivateModal(false);
    } catch (err: any) {
      if (err.message?.includes("User rejected")) {
        setError("您取消了签名");
      } else {
        setError(err.message || "停用失败");
      }
    } finally {
      setDeactivating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-slate-500">加载中...</div>
      </div>
    );
  }

  if (!didInfo) {
    return (
      <div className="text-center py-16">
        <div className="text-4xl mb-4">🔍</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">DID 未找到</h1>
        <p className="text-slate-500 mb-6">该 DID 不存在或已被停用</p>
        <Link
          to="/did"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          返回列表
        </Link>
      </div>
    );
  }

  const canEdit = isController || currentDID === decodedDID;
  const isDeactivated = didInfo.status === "deactivated";

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-slate-900">DID 详情</h1>
            <StatusBadge status={didInfo.status} />
            {canEdit && (
              <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded">
                我的 DID
              </span>
            )}
          </div>
          <div className="font-mono text-slate-500 break-all">{decodedDID}</div>
        </div>
        {canEdit && !isDeactivated && (
          <div className="flex gap-2">
            <Link
              to={`/did/${encodeURIComponent(decodedDID)}/edit`}
              className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
            >
              编辑
            </Link>
            <button
              onClick={() => setShowDeactivateModal(true)}
              className="px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50"
            >
              停用
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card title="基本信息">
            <InfoGrid>
              <InfoItem label="DID" value={decodedDID} mono />
              <InfoItem label="命名空间" value={didInfo.namespace} />
              <InfoItem label="标识符" value={didInfo.identifier} />
              <InfoItem
                label="创建时间"
                value={formatDate(didInfo.createdAt)}
              />
              <InfoItem
                label="更新时间"
                value={formatDate(didInfo.updatedAt)}
              />
            </InfoGrid>
          </Card>

          {/* Verification Methods */}
          {didDocument && didDocument.verificationMethod && (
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
              <div className="space-y-4">
                {didDocument.verificationMethod.map((vm) => (
                  <div key={vm.id} className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-900">
                        {vm.id.split("#")[1]}
                      </span>
                      <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded">
                        {vm.type}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500">
                      用途: {getKeyUsage(vm.id, didDocument)}
                    </div>
                    <details className="mt-2">
                      <summary className="text-sm text-blue-600 cursor-pointer">
                        查看公钥
                      </summary>
                      <pre className="mt-2 p-2 bg-white rounded text-xs overflow-auto">
                        {JSON.stringify(vm.publicKeyJwk, null, 2)}
                      </pre>
                    </details>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Services */}
          {didDocument?.service && didDocument.service.length > 0 && (
            <Card title="服务端点">
              <div className="space-y-4">
                {didDocument.service.map((svc) => (
                  <div key={svc.id} className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-slate-900">
                        {svc.id.split("#")[1]}
                      </span>
                      <span className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                        {svc.type}
                      </span>
                    </div>
                    <div className="text-sm text-slate-500">
                      {typeof svc.serviceEndpoint === "string" ? (
                        svc.serviceEndpoint
                      ) : (
                        <div className="space-y-1">
                          {svc.serviceEndpoint.internal && (
                            <div>内部: {svc.serviceEndpoint.internal}</div>
                          )}
                          {svc.serviceEndpoint.external && (
                            <div>外部: {svc.serviceEndpoint.external}</div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Raw Document */}
          {didDocument && (
            <Card
              title="原始文档"
              action={
                <button
                  onClick={() =>
                    navigator.clipboard.writeText(
                      JSON.stringify(didDocument, null, 2),
                    )
                  }
                  className="text-sm text-blue-600 hover:text-blue-700"
                >
                  复制
                </button>
              }
            >
              <pre className="p-4 bg-slate-50 rounded-lg text-xs overflow-auto max-h-96">
                {JSON.stringify(didDocument, null, 2)}
              </pre>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* NATP Extension */}
          <Card title="NATP 信息">
            <div className="space-y-3">
              <div>
                <div className="text-sm text-slate-500">角色</div>
                <div className="font-medium text-slate-900">{didInfo.role}</div>
              </div>
              {didDocument?.natp?.kybStatus && (
                <div>
                  <div className="text-sm text-slate-500">KYB 状态</div>
                  <div className="font-medium text-slate-900">
                    {didDocument.natp.kybStatus}
                  </div>
                </div>
              )}
              {didDocument?.natp?.kycStatus && (
                <div>
                  <div className="text-sm text-slate-500">KYC 状态</div>
                  <div className="font-medium text-slate-900">
                    {didDocument.natp.kycStatus}
                    {didDocument.natp.kycLevel &&
                      ` (${didDocument.natp.kycLevel})`}
                  </div>
                </div>
              )}
              {didDocument?.natp?.walletAddress && (
                <div>
                  <div className="text-sm text-slate-500">钱包地址</div>
                  <div className="font-mono text-sm text-slate-900 break-all">
                    {didDocument.natp.walletAddress}
                  </div>
                </div>
              )}
              {didDocument?.natp?.jurisdictions && (
                <div>
                  <div className="text-sm text-slate-500">管辖区域</div>
                  <div className="font-medium text-slate-900">
                    {didDocument.natp.jurisdictions.join(", ")}
                  </div>
                </div>
              )}
            </div>
          </Card>

          {/* Capabilities */}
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
            <div className="space-y-2">
              {didInfo.capabilities?.map((cap) => (
                <CapabilityItem key={cap} capability={cap} />
              )) || <div className="text-slate-500 text-sm">无</div>}
            </div>
          </Card>

          {/* Controller */}
          {didDocument?.controller && (
            <Card title="控制者">
              <div className="space-y-2">
                {didDocument.controller.map((ctrl) => (
                  <div
                    key={ctrl}
                    className="font-mono text-sm text-slate-600 break-all"
                  >
                    {ctrl}
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* History Link */}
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

      {/* Deactivate Modal */}
      {showDeactivateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-slate-900 mb-2">停用 DID</h2>
            <p className="text-slate-500 mb-4">
              此操作不可撤销。停用后，该 DID 将无法用于任何协议交互。
            </p>

            <div className="mb-4">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                停用原因
              </label>
              <select
                value={deactivateReason}
                onChange={(e) => setDeactivateReason(e.target.value as any)}
                className="w-full px-4 py-2 border border-slate-200 rounded-lg"
              >
                <option value="VOLUNTARY">自愿停用</option>
                <option value="KEY_COMPROMISED">密钥泄露</option>
              </select>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
              <div className="text-sm text-red-700">
                <strong>警告：</strong>
                停用后将无法恢复，关联的 Ticket 签发能力将失效。
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeactivateModal(false)}
                disabled={deactivating}
                className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                取消
              </button>
              <button
                onClick={handleDeactivate}
                disabled={deactivating}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {deactivating ? "停用中..." : "确认停用"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Components

function Card({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}

function InfoGrid({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{children}</div>
  );
}

function InfoItem({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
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

function StatusBadge({ status }: { status: string }) {
  if (status === "active") {
    return (
      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
        活跃
      </span>
    );
  }
  return (
    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">
      已停用
    </span>
  );
}

function CapabilityItem({ capability }: { capability: DIDCapability }) {
  const info = capabilityInfo[capability];
  if (!info) return null;

  return (
    <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
      <span className="text-lg">{info.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-slate-900">{info.name}</div>
        <div className="text-xs text-slate-500 truncate">
          {info.description}
        </div>
      </div>
    </div>
  );
}

function getKeyUsage(keyId: string, doc: DIDDocument): string {
  const usages: string[] = [];
  if (doc.authentication?.includes(keyId)) usages.push("认证");
  if (doc.assertionMethod?.includes(keyId)) usages.push("签名");
  if (doc.keyAgreement?.includes(keyId)) usages.push("加密");
  return usages.join(", ") || "未指定";
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
