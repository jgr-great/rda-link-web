/**
 * DID Deactivate Confirmation Modal
 */

import { useState } from "react";
import { Modal, ModalActions } from "@/components/ui";
import { DangerAlert } from "@/components/ui/WarningAlert";

type DeactivateReason = "VOLUNTARY" | "KEY_COMPROMISED";

interface DeactivateModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason: DeactivateReason) => Promise<void>;
  loading?: boolean;
}

export function DeactivateModal({
  open,
  onClose,
  onConfirm,
  loading = false,
}: DeactivateModalProps) {
  const [reason, setReason] = useState<DeactivateReason>("VOLUNTARY");

  const handleConfirm = async () => {
    await onConfirm(reason);
  };

  return (
    <Modal open={open} onClose={onClose} title="停用 DID">
      <p className="text-slate-500 mb-4">
        此操作不可撤销。停用后，该 DID 将无法用于任何协议交互。
      </p>

      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 mb-2">
          停用原因
        </label>
        <select
          value={reason}
          onChange={(e) => setReason(e.target.value as DeactivateReason)}
          className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        >
          <option value="VOLUNTARY">自愿停用</option>
          <option value="KEY_COMPROMISED">密钥泄露</option>
        </select>
      </div>

      <DangerAlert className="mb-4">
        <strong>警告：</strong>
        停用后将无法恢复，关联的 Ticket 签发能力将失效。
      </DangerAlert>

      <ModalActions>
        <button
          onClick={onClose}
          disabled={loading}
          className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 disabled:opacity-50 transition-colors"
        >
          取消
        </button>
        <button
          onClick={handleConfirm}
          disabled={loading}
          className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "停用中..." : "确认停用"}
        </button>
      </ModalActions>
    </Modal>
  );
}
