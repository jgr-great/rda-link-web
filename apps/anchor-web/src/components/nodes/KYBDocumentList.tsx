import { useState } from "react";
import type { KYBDocument } from "@/types/node";
import { KYB_DOCUMENT_CONFIG } from "@/constants/nodes";
import { KYBPreviewModal } from "./KYBPreviewModal";

interface KYBDocumentListProps {
  documents: KYBDocument[];
  className?: string;
}

export function KYBDocumentList({
  documents,
  className = "",
}: KYBDocumentListProps) {
  const [previewDoc, setPreviewDoc] = useState<KYBDocument | null>(null);

  return (
    <div
      className={`bg-white border border-slate-200 rounded-lg p-6 ${className}`}
    >
      <h3 className="font-medium text-slate-900 mb-4">KYB 材料</h3>

      {documents.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">暂无材料</p>
      ) : (
        <div className="space-y-3">
          {documents.map((doc, index) => (
            <DocumentItem
              key={index}
              document={doc}
              onPreview={() => setPreviewDoc(doc)}
            />
          ))}
        </div>
      )}

      <KYBPreviewModal
        isOpen={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        document={previewDoc}
      />
    </div>
  );
}

interface DocumentItemProps {
  document: KYBDocument;
  onPreview: () => void;
}

function DocumentItem({ document, onPreview }: DocumentItemProps) {
  const config = KYB_DOCUMENT_CONFIG[document.type];

  return (
    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
      <div className="flex items-center gap-3">
        <span className="text-xl">📄</span>
        <div>
          <div className="font-medium text-sm text-slate-900">
            {config.label}
          </div>
          <div className="text-xs text-slate-500">{document.fileName}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-green-600 text-xs flex items-center gap-1">
          <svg
            className="w-3.5 h-3.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
          已验证
        </span>
        <button
          onClick={onPreview}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          查看
        </button>
      </div>
    </div>
  );
}
