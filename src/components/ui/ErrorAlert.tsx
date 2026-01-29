/**
 * 错误提示组件
 */

interface ErrorAlertProps {
  message: string;
  className?: string;
}

export function ErrorAlert({ message, className = "" }: ErrorAlertProps) {
  return (
    <div
      className={`p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex gap-2 ${className}`}
    >
      <span>❌</span>
      <span>{message}</span>
    </div>
  );
}
