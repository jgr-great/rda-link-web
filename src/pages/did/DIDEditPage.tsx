import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useSignMessage } from "wagmi";
import { useAuthStore, useIsController } from "@/stores/auth";
import { didApi } from "@/api";
import { buildSigningMessage } from "@/lib/signing";
import type { DIDDocument } from "@/types";

type Tab = "keys" | "services" | "natp";

export function DIDEditPage() {
  const { did } = useParams<{ did: string }>();
  const decodedDID = decodeURIComponent(did || "");

  const signMessage = useSignMessage();
  const isController = useIsController(decodedDID);
  const currentDID = useAuthStore((s) => s.did);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [document, setDocument] = useState<DIDDocument | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>("keys");

  // 编辑状态
  const [keysToRemove, setKeysToRemove] = useState<string[]>([]);
  const [servicesToRemove, setServicesToRemove] = useState<string[]>([]);
  const [newService, setNewService] = useState({
    id: "",
    type: "NatpSidecar",
    endpoint: "",
  });

  // 加载 DID Document
  useEffect(() => {
    async function loadDocument() {
      try {
        const result = await didApi.resolve(decodedDID);
        if (result.didDocument) {
          setDocument(result.didDocument);
        } else {
          setError("DID 不存在");
        }
      } catch (err: any) {
        setError(err.message || "加载失败");
      } finally {
        setLoading(false);
      }
    }

    if (decodedDID) {
      loadDocument();
    }
  }, [decodedDID]);

  // 检查权限
  if (!loading && !isController && currentDID !== decodedDID) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="text-5xl mb-4">🔒</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">无权限编辑</h1>
        <p className="text-slate-500 mb-6">只有 DID 的控制者可以编辑此 DID</p>
        <Link
          to={`/did/${encodeURIComponent(decodedDID)}`}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          返回详情
        </Link>
      </div>
    );
  }

  const handleSave = async () => {
    if (!document) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      // 构建签名消息
      const { message, timestamp } = buildSigningMessage({
        action: "DID_UPDATE",
        did: decodedDID,
        extra: {
          "Remove Keys": keysToRemove.join(", ") || "none",
          "Remove Services": servicesToRemove.join(", ") || "none",
        },
      });
      const signature = await signMessage.mutateAsync({ message });

      // 调用更新 API
      const updatedDoc = await didApi.update(decodedDID, {
        removeKeys: keysToRemove,
        removeServices: servicesToRemove,
        signature,
        signedAt: timestamp,
      });

      setDocument(updatedDoc);
      setKeysToRemove([]);
      setServicesToRemove([]);
      setSuccess("更新成功");

      // 如果是当前用户的 DID，更新 store
      if (currentDID === decodedDID) {
        useAuthStore.getState().setDID(decodedDID, updatedDoc);
      }
    } catch (err: any) {
      if (err.message?.includes("User rejected")) {
        setError("您取消了签名");
      } else {
        setError(err.message || "更新失败");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleKeyRemoval = (keyId: string) => {
    if (keysToRemove.includes(keyId)) {
      setKeysToRemove(keysToRemove.filter((k) => k !== keyId));
    } else {
      // 检查是否是最后一个认证密钥
      const authKeys = document?.authentication || [];
      const remainingAuthKeys = authKeys.filter(
        (k) => !keysToRemove.includes(k) && k !== keyId,
      );
      if (remainingAuthKeys.length === 0) {
        setError("至少需要保留一个认证密钥");
        return;
      }
      setKeysToRemove([...keysToRemove, keyId]);
    }
  };

  const toggleServiceRemoval = (serviceId: string) => {
    if (servicesToRemove.includes(serviceId)) {
      setServicesToRemove(servicesToRemove.filter((s) => s !== serviceId));
    } else {
      setServicesToRemove([...servicesToRemove, serviceId]);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-slate-500">加载中...</div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="text-5xl mb-4">❌</div>
        <h1 className="text-xl font-bold text-slate-900 mb-2">DID 不存在</h1>
        <Link to="/did" className="text-blue-600 hover:text-blue-700">
          返回列表
        </Link>
      </div>
    );
  }

  const hasChanges = keysToRemove.length > 0 || servicesToRemove.length > 0;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">编辑 DID</h1>
          <div className="font-mono text-sm text-slate-500 mt-1">
            {decodedDID}
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            to={`/did/${encodeURIComponent(decodedDID)}`}
            className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50"
          >
            取消
          </Link>
          <button
            onClick={handleSave}
            disabled={!hasChanges || saving}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "保存中..." : "保存更改"}
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm">
          {success}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="border-b border-slate-200">
          <nav className="flex">
            {[
              { id: "keys", label: "验证方法" },
              { id: "services", label: "服务端点" },
              { id: "natp", label: "NATP 信息" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`px-6 py-3 text-sm font-medium border-b-2 -mb-px ${
                  activeTab === tab.id
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* 验证方法 Tab */}
          {activeTab === "keys" && (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                管理 DID 的验证方法（密钥）。至少需要保留一个认证密钥。
              </p>

              {document.verificationMethod?.map((vm) => {
                const isMarkedForRemoval = keysToRemove.some(
                  (k) => vm.id.endsWith(k) || vm.id === k,
                );
                const keyFragment = vm.id.split("#")[1] || vm.id;

                return (
                  <div
                    key={vm.id}
                    className={`p-4 rounded-lg border ${
                      isMarkedForRemoval
                        ? "bg-red-50 border-red-200"
                        : "bg-slate-50 border-slate-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-slate-900">
                          #{keyFragment}
                        </div>
                        <div className="text-sm text-slate-500">{vm.type}</div>
                        <div className="text-xs text-slate-400 mt-1">
                          用途: {getKeyUsage(vm.id, document)}
                        </div>
                      </div>
                      <button
                        onClick={() => toggleKeyRemoval(keyFragment)}
                        className={`px-3 py-1 text-sm rounded ${
                          isMarkedForRemoval
                            ? "bg-white text-slate-600 border border-slate-200"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {isMarkedForRemoval ? "取消移除" : "移除"}
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* 添加新密钥（简化版） */}
              <div className="pt-4 border-t border-slate-200">
                <div className="text-sm font-medium text-slate-700 mb-2">
                  添加新密钥
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  添加密钥功能需要在本地生成密钥对。请使用
                  <Link
                    to="/did/tools/keygen"
                    className="text-blue-600 hover:underline mx-1"
                  >
                    密钥生成工具
                  </Link>
                  生成后再添加。
                </p>
              </div>
            </div>
          )}

          {/* 服务端点 Tab */}
          {activeTab === "services" && (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                管理 DID 的服务端点，如 Sidecar、Console 等。
              </p>

              {document.service && document.service.length > 0 ? (
                document.service.map((svc) => {
                  const isMarkedForRemoval = servicesToRemove.some(
                    (s) => svc.id.endsWith(s) || svc.id === s,
                  );
                  const svcFragment = svc.id.split("#")[1] || svc.id;

                  return (
                    <div
                      key={svc.id}
                      className={`p-4 rounded-lg border ${
                        isMarkedForRemoval
                          ? "bg-red-50 border-red-200"
                          : "bg-slate-50 border-slate-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-slate-900">
                            #{svcFragment}
                          </div>
                          <div className="text-sm text-slate-500">
                            {svc.type}
                          </div>
                          <div className="text-xs text-slate-400 mt-1 font-mono">
                            {typeof svc.serviceEndpoint === "string"
                              ? svc.serviceEndpoint
                              : JSON.stringify(svc.serviceEndpoint)}
                          </div>
                        </div>
                        <button
                          onClick={() => toggleServiceRemoval(svcFragment)}
                          className={`px-3 py-1 text-sm rounded ${
                            isMarkedForRemoval
                              ? "bg-white text-slate-600 border border-slate-200"
                              : "bg-red-100 text-red-600"
                          }`}
                        >
                          {isMarkedForRemoval ? "取消移除" : "移除"}
                        </button>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8 text-slate-500">
                  暂无服务端点
                </div>
              )}

              {/* 添加新服务 */}
              <div className="pt-4 border-t border-slate-200">
                <div className="text-sm font-medium text-slate-700 mb-3">
                  添加新服务
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="服务 ID"
                    value={newService.id}
                    onChange={(e) =>
                      setNewService({ ...newService, id: e.target.value })
                    }
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                  <select
                    value={newService.type}
                    onChange={(e) =>
                      setNewService({ ...newService, type: e.target.value })
                    }
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  >
                    <option value="NatpSidecar">NatpSidecar</option>
                    <option value="NatpConsole">NatpConsole</option>
                    <option value="NatpAuditApi">NatpAuditApi</option>
                  </select>
                  <input
                    type="text"
                    placeholder="端点 URL"
                    value={newService.endpoint}
                    onChange={(e) =>
                      setNewService({ ...newService, endpoint: e.target.value })
                    }
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  添加服务需要保存后生效
                </p>
              </div>
            </div>
          )}

          {/* NATP 信息 Tab */}
          {activeTab === "natp" && (
            <div className="space-y-4">
              <p className="text-sm text-slate-500">
                NATP 扩展信息是只读的，部分字段需要通过特定流程更新。
              </p>

              {document.natp ? (
                <div className="grid grid-cols-2 gap-4">
                  <InfoField label="角色" value={document.natp.role} />
                  <InfoField
                    label="注册时间"
                    value={
                      document.natp.registeredAt
                        ? new Date(document.natp.registeredAt).toLocaleString(
                            "zh-CN",
                          )
                        : "-"
                    }
                  />
                  {document.natp.walletAddress && (
                    <InfoField
                      label="钱包地址"
                      value={document.natp.walletAddress}
                      mono
                    />
                  )}
                  {document.natp.kycStatus && (
                    <InfoField
                      label="KYC 状态"
                      value={document.natp.kycStatus}
                    />
                  )}
                  {document.natp.capabilities && (
                    <div className="col-span-2">
                      <div className="text-sm text-slate-500 mb-1">能力</div>
                      <div className="flex flex-wrap gap-2">
                        {document.natp.capabilities.map((cap) => (
                          <span
                            key={cap}
                            className="px-2 py-1 bg-green-50 text-green-700 text-xs rounded"
                          >
                            {cap}
                          </span>
                        ))}
                      </div>
                      <Link
                        to="/did/upgrade"
                        className="text-sm text-blue-600 hover:text-blue-700 mt-2 inline-block"
                      >
                        升级能力 →
                      </Link>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  无 NATP 扩展信息
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 变更预览 */}
      {hasChanges && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="font-medium text-amber-800 mb-2">待保存的变更</div>
          <ul className="text-sm text-amber-700 space-y-1">
            {keysToRemove.map((k) => (
              <li key={k}>• 移除密钥: #{k}</li>
            ))}
            {servicesToRemove.map((s) => (
              <li key={s}>• 移除服务: #{s}</li>
            ))}
          </ul>
          <p className="text-xs text-amber-600 mt-2">
            保存时需要使用钱包签名确认
          </p>
        </div>
      )}
    </div>
  );
}

function InfoField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="p-3 bg-slate-50 rounded-lg">
      <div className="text-xs text-slate-500">{label}</div>
      <div
        className={`text-sm text-slate-900 ${mono ? "font-mono break-all" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}

function getKeyUsage(keyId: string, doc: DIDDocument): string {
  const usages: string[] = [];
  if (
    doc.authentication?.some(
      (k) => k === keyId || keyId.endsWith(k.split("#")[1] || ""),
    )
  ) {
    usages.push("认证");
  }
  if (
    doc.assertionMethod?.some(
      (k) => k === keyId || keyId.endsWith(k.split("#")[1] || ""),
    )
  ) {
    usages.push("签名");
  }
  if (
    doc.keyAgreement?.some(
      (k) => k === keyId || keyId.endsWith(k.split("#")[1] || ""),
    )
  ) {
    usages.push("加密");
  }
  return usages.join(", ") || "未指定";
}
