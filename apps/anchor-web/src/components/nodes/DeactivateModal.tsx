import { useState } from "react";
import { Modal } from "@/components/ui";
import type { DeactivateReason } from "@/types/node";
import { DEACTIVATE_REASON_CONFIG } from "@/constants/nodes";

interface DeactivateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: DeactivateReason, details: string) => Promise<void>;
  nodeName: string;
  nodeDid: string;
}

export function DeactivateModal({
  isOpen,
  onClose,
  onConfirm,
  nodeName,
  nodeDid,
}: DeactivateModalProps) {
  const [reason, setReason] = useState<DeactivateReason | "">("");
  const [details, setDetails] = useState("");
  const [confirmName, setConfirmName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isConfirmValid = confirmName === nodeName;
  const canSubmit = reason && details.trim() && isConfirmValid;

  const handleConfirm = async () => {
    if (!canSubmit || !reason) return;

    setLoading(true);
    setError("");

    try {
      await onConfirm(reason, details);
      resetForm();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setReason("");
    setDetails("");
    setConfirmName("");
    setError("");
  };

  const handleClose = () => {
    if (!loading) {
      resetForm();
      onClose();
    }
  };

  return (
    <Modal open={isOpen} onClose={handleClose} title="强制退网" maxWidth="lg">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-lg">
          <svg
            className="w-5 h-5 flex-shrink-0"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <span className="text-sm font-medium">
            此操作不可逆，请谨慎操作！
          </span>
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex">
            <span className="text-slate-500 w-20">节点名称</span>
            <span className="text-slate-900 font-medium">{nodeName}</span>
          </div>
          <div className="flex">
            <span className="text-slate-500 w-20">节点 DID</span>
            <span className="text-slate-900 font-mono text-xs">{nodeDid}</span>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            退网原因 <span className="text-red-500">*</span>
          </label>
          <div className="space-y-2">
            {(Object.keys(DEACTIVATE_REASON_CONFIG) as DeactivateReason[]).map(
              (key) => (
                <label
                  key={key}
                  className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                    reason === key
                      ? "border-red-300 bg-red-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="reason"
                    value={key}
                    checked={reason === key}
                    onChange={() => setReason(key)}
                    className="mt-0.5"
                  />
                  <div>
                    <div className="font-medium text-sm text-slate-900">
                      {DEACTIVATE_REASON_CONFIG[key].label}
                    </div>
                    <div className="text-xs text-slate-500">
                      {DEACTIVATE_REASON_CONFIG[key].description}
                    </div>
                  </div>
                </label>
              ),
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            详细说明 <span className="text-red-500">*</span>
          </label>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="请输入详细说明..."
            rows={3}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
        </div>

        <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
          <p className="font-medium mb-1">退网后的影响:</p>
          <ul className="list-disc list-inside space-y-0.5 text-slate-500">
            <li>DID 将被标记为 deactivated</li>
            <li>撤销所有已签发的 Ticket</li>
            <li>删除 DNS 记录</li>
            <li>移除 VPN 配置</li>
            <li>审计日志归档</li>
          </ul>
        </div>

        <div className="border-t border-slate-200 pt-4">
          <label className="block text-sm font-medium text-slate-700 mb-1">
            请输入节点名称以确认:{" "}
            <span className="font-mono text-red-600">{nodeName}</span>
          </label>
          <input
            type="text"
            value={confirmName}
            onChange={(e) => setConfirmName(e.target.value)}
            placeholder="输入节点名称..."
            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 ${
              confirmName && !isConfirmValid
                ? "border-red-300 focus:ring-red-500"
                : "border-slate-200 focus:ring-red-500"
            }`}
          />
          {confirmName && !isConfirmValid && (
            <p className="text-xs text-red-600 mt-1">节点名称不匹配</p>
          )}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={handleClose}
            disabled={loading}
            className="px-4 py-2 text-sm text-slate-600 hover:text-slate-800 disabled:opacity-50"
          >
            取消
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading || !canSubmit}
            className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {loading && (
              <svg
                className="w-4 h-4 animate-spin"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
            )}
            确认退网
          </button>
        </div>
      </div>
    </Modal>
  );
}
