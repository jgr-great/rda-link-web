/**
 * Verification Method Card Component
 */

import type { VerificationMethod, DIDDocument } from "@/types";

interface VerificationMethodCardProps {
  method: VerificationMethod;
  document?: DIDDocument;
}

export function VerificationMethodCard({
  method,
  document,
}: VerificationMethodCardProps) {
  const keyId = method.id.split("#")[1] || method.id;
  const usage = document ? getKeyUsage(method.id, document) : "未指定";

  return (
    <div className="p-4 bg-slate-50 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="font-medium text-slate-900">{keyId}</span>
        <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded">
          {method.type}
        </span>
      </div>
      <div className="text-sm text-slate-500">用途: {usage}</div>
      <details className="mt-2">
        <summary className="text-sm text-blue-600 cursor-pointer hover:text-blue-700">
          查看公钥
        </summary>
        <pre className="mt-2 p-2 bg-white rounded text-xs overflow-auto border border-slate-100">
          {JSON.stringify(method.publicKeyJwk, null, 2)}
        </pre>
      </details>
    </div>
  );
}

/**
 * Verification Method List
 */
interface VerificationMethodListProps {
  methods: VerificationMethod[];
  document?: DIDDocument;
}

export function VerificationMethodList({
  methods,
  document,
}: VerificationMethodListProps) {
  if (!methods || methods.length === 0) {
    return <div className="text-slate-500 text-sm">无验证方法</div>;
  }

  return (
    <div className="space-y-4">
      {methods.map((vm) => (
        <VerificationMethodCard key={vm.id} method={vm} document={document} />
      ))}
    </div>
  );
}

/**
 * Get key usage from document
 */
function getKeyUsage(keyId: string, doc: DIDDocument): string {
  const usages: string[] = [];
  if (doc.authentication?.includes(keyId)) usages.push("认证");
  if (doc.assertionMethod?.includes(keyId)) usages.push("签名");
  if (doc.keyAgreement?.includes(keyId)) usages.push("加密");
  return usages.join(", ") || "未指定";
}
