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
      <p className="text-slate-500 mb-6">前往账户设置查看您的 DID 详情</p>
      <Link
        to="/settings/did"
        className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
      >
        查看我的 DID
      </Link>
    </div>
  );
}
