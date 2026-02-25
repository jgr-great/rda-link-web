import { useState, useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { identityApi } from "@/api/identity";
import { ScopeCard } from "../scopes/ScopeCard";
import type { MyScopeInfo } from "@/types/identity";

export function MyOrganizationsPage() {
  const [scopes, setScopes] = useState<MyScopeInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const data = await identityApi.getMyScopes();
        setScopes(data);
      } catch (err: any) {
        setError(err.message || "加载失败");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">我的组织</h2>
        <p className="text-sm text-slate-500 mt-1">您已加入的组织和项目</p>
      </div>

      {error && <ErrorAlert message={error} />}

      {scopes.length === 0 ? (
        <Card>
          <div className="text-center py-12">
            <p className="text-sm text-slate-500">您尚未加入任何组织或项目</p>
            <p className="text-xs text-slate-400 mt-1">
              通过邀请链接或管理员添加加入组织
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {scopes.map((info) => (
            <ScopeCard
              key={info.scope.id}
              {...info}
              detailPath={`/scopes/${info.scope.id}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
