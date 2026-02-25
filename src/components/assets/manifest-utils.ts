export const ANCHOR_STATUS_CONFIG: Record<string, { label: string; color: string; bgColor: string; borderColor: string }> = {
  pending: { label: "待锚定", color: "text-yellow-800", bgColor: "bg-yellow-50", borderColor: "border-yellow-300" },
  confirmed: { label: "已锚定", color: "text-green-800", bgColor: "bg-green-50", borderColor: "border-green-300" },
  failed: { label: "锚定失败", color: "text-red-800", bgColor: "bg-red-50", borderColor: "border-red-300" },
};

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
}

export function getFileExtension(path: string): string {
  const parts = path.split(".");
  return parts.length > 1 ? parts[parts.length - 1].toLowerCase() : "";
}

export function getFileCategory(ext: string): string {
  if (["pdf", "doc", "docx"].includes(ext)) return "pdf";
  if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext)) return "image";
  if (["xls", "xlsx", "csv"].includes(ext)) return "excel";
  return "other";
}
