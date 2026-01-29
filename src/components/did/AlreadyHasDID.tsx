/**
 * Already Has DID Component
 */

import { Link } from "react-router-dom";

interface AlreadyHasDIDProps {
  did: string;
}

export function AlreadyHasDID({ did }: AlreadyHasDIDProps) {
  return (
    <div className="max-w-md mx-auto text-center py-16">
      <div className="text-5xl mb-4">✅</div>
      <h1 className="text-xl font-bold text-slate-900 mb-2">您已拥有 DID</h1>
      <p className="text-slate-500 mb-2 font-mono text-sm break-all">{did}</p>
      <p className="text-slate-500 mb-6">如需升级能力，请前往能力升级页面</p>
      <div className="flex gap-3 justify-center">
        <Link
          to={`/did/${encodeURIComponent(did)}`}
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
        >
          查看详情
        </Link>
        <Link
          to="/did/upgrade"
          className="px-6 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200"
        >
          升级能力
        </Link>
      </div>
    </div>
  );
}
