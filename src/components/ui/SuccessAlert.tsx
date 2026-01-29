/**
 * 成功提示组件
 */

interface SuccessAlertProps {
  message: string;
  className?: string;
  onDismiss?: () => void;
}

export function SuccessAlert({
  message,
  className = "",
  onDismiss,
}: SuccessAlertProps) {
  return (
    <div
      className={`p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm flex items-center gap-2 ${className}`}
    >
      <span>✅</span>
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="text-green-500 hover:text-green-700 transition-colors"
          aria-label="关闭"
        >
          ✕
        </button>
      )}
    </div>
  );
}
