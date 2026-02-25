import { useState } from "react";
import { Modal } from "@/components/ui";

interface SuspendModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => Promise<void>;
  nodeName: string;
  nodeDid: string;
}

export function SuspendModal({
  isOpen,
  onClose,
  onConfirm,
  nodeName,
  nodeDid,
}: SuspendModalProps) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleConfirm = async () => {
    if (!reason.trim()) {
      setError("请输入暂停原因");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onConfirm(reason);
      setReason("");
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setReason("");
      setError("");
      onClose();
    }
  };

  return (
    <Modal open={isOpen} onClose={handleClose} title="暂停节点服务">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-orange-600 bg-orange-50 p-3 rounded-lg">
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
          <span className="text-sm">您确定要暂停该节点的服务吗？</span>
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
          <label className="block text-sm font-medium text-slate-700 mb-1">
            暂停原因 <span className="text-red-500">*</span>
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="请输入暂停原因..."
            rows={3}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
          <p className="font-medium mb-1">暂停后的影响:</p>
          <ul className="list-disc list-inside space-y-0.5 text-slate-500">
            <li>节点无法接收新请求</li>
            <li>已签发的 Ticket 仍可验证</li>
            <li>VPN 连接保持</li>
            <li>可随时恢复服务</li>
          </ul>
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
            disabled={loading || !reason.trim()}
            className="px-4 py-2 bg-orange-600 text-white text-sm font-medium rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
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
            确认暂停
          </button>
        </div>
      </div>
    </Modal>
  );
}
