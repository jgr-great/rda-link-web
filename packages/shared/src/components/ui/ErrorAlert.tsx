/**
 * 错误提示组件
 */

interface ErrorAlertProps {
  message: string;
  className?: string;
  onRetry?: () => void;
}

export function ErrorAlert({ message, className = "", onRetry }: ErrorAlertProps) {
  return (
    <div
      className={`p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex gap-2 items-center justify-between ${className}`}
    >
      <div className="flex gap-2">
        <span>❌</span>
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-red-700 hover:text-red-800 font-medium text-sm flex-shrink-0"
        >
          重试
        </button>
      )}
    </div>
  );
}
