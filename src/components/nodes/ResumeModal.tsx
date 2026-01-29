import { useState } from "react";
import { Modal } from "@/components/ui";

interface ResumeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  nodeName: string;
  nodeDid: string;
}

export function ResumeModal({
  isOpen,
  onClose,
  onConfirm,
  nodeName,
  nodeDid,
}: ResumeModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleConfirm = async () => {
    setLoading(true);
    setError("");

    try {
      await onConfirm();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setError("");
      onClose();
    }
  };

  return (
    <Modal open={isOpen} onClose={handleClose} title="恢复节点服务">
      <div className="space-y-4">
        <p className="text-slate-600">您确定要恢复该节点的服务吗？</p>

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

        <div className="text-sm text-slate-600 bg-slate-50 p-3 rounded-lg">
          <p className="font-medium mb-1">恢复后:</p>
          <ul className="list-disc list-inside space-y-0.5 text-slate-500">
            <li>节点将恢复接收新请求</li>
            <li>状态变更为「在线」或「离线」（取决于心跳）</li>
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
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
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
            确认恢复
          </button>
        </div>
      </div>
    </Modal>
  );
}
