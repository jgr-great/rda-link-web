import { useState } from "react";
import { Modal } from "@/components/ui";

interface CastVoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (approve: boolean, comment: string) => Promise<void>;
  voteType: "approve" | "reject";
  voteTitle: string;
}

export function CastVoteModal({
  isOpen,
  onClose,
  onConfirm,
  voteType,
  voteTitle,
}: CastVoteModalProps) {
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isApprove = voteType === "approve";
  const requireComment = !isApprove;

  const handleConfirm = async () => {
    if (requireComment && !comment.trim()) {
      setError("请输入反对理由");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await onConfirm(isApprove, comment);
      setComment("");
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      setComment("");
      setError("");
      onClose();
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={isApprove ? "投赞成票" : "投反对票"}
    >
      <div className="space-y-4">
        <p className="text-slate-600">
          您确定要对此提案投{isApprove ? "赞成" : "反对"}票吗？
        </p>

        <div className="text-sm bg-slate-50 p-3 rounded-lg">
          <span className="text-slate-500">提案: </span>
          <span className="text-slate-900">{voteTitle}</span>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            {isApprove ? "投票意见 (选填)" : "反对理由"}{" "}
            {requireComment && <span className="text-red-500">*</span>}
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              isApprove ? "请输入您的意见（选填）..." : "请输入反对理由..."
            }
            rows={3}
            className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {!isApprove && (
          <div className="flex items-center gap-2 text-sm text-orange-600 bg-orange-50 p-3 rounded-lg">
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
            <span>反对票会被记录在链上，请谨慎投票</span>
          </div>
        )}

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
            disabled={loading || (requireComment && !comment.trim())}
            className={`px-4 py-2 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 ${
              isApprove
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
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
            确认{isApprove ? "赞成" : "反对"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
