/**
 * DID Not Found Component
 */

import { Link } from "react-router-dom";

interface DIDNotFoundProps {
  message?: string;
  backTo?: string;
  backLabel?: string;
}

export function DIDNotFound({
  message = "该 DID 不存在或已被停用",
  backTo = "/did",
  backLabel = "返回列表",
}: DIDNotFoundProps) {
  return (
    <div className="text-center py-16">
      <div className="text-4xl mb-4">🔍</div>
      <h1 className="text-xl font-bold text-slate-900 mb-2">DID 未找到</h1>
      <p className="text-slate-500 mb-6">{message}</p>
      <Link
        to={backTo}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        {backLabel}
      </Link>
    </div>
  );
}
