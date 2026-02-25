import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { ErrorAlert } from "@/components/ui/ErrorAlert";
import { adminScopesApi, adminRolesApi, adminInvitesApi } from "@/api/admin";
import type { Scope, ScopeType, ScopeChild } from "@/types/identity";
import { EditScopeModal } from "../admin/scope-detail/EditScopeModal";
import { RolesTab } from "../admin/scope-detail/RolesTab";
import { MembersTab } from "../admin/scope-detail/MembersTab";
import { InvitesTab } from "../admin/scope-detail/InvitesTab";
import { ProjectAssetsTab } from "./scope-detail/ProjectAssetsTab";

type TabId = "roles" | "members" | "invites" | "assets";

const baseTabs: { id: TabId; label: string }[] = [
  { id: "members", label: "成员" },
  { id: "roles", label: "角色" },
  { id: "invites", label: "邀请链接" },
];

const scopeTypeLabels: Record<ScopeType, string> = {
  platform: "平台",
  organization: "组织",
  project: "项目",
};

const scopeTypeBadgeClasses: Record<ScopeType, string> = {
  platform: "bg-purple-50 text-purple-700 border-purple-200",
  organization: "bg-blue-50 text-blue-700 border-blue-200",
  project: "bg-green-50 text-green-700 border-green-200",
};

interface ScopeStats {
  membersCount: number;
  rolesCount: number;
  invitesCount: number;
}

export function UserScopeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [scope, setScope] = useState<Scope | null>(null);
  const [stats, setStats] = useState<ScopeStats>({
    membersCount: 0,
    rolesCount: 0,
    invitesCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabId | null>(null);
  const [showEdit, setShowEdit] = useState(false);

  const fetchScope = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [scopeData, members, roles, invites] = await Promise.all([
        adminScopesApi.get(id),
        adminScopesApi.listMembers(id).catch(() => []),
        adminRolesApi.list(id).catch(() => []),
        adminInvitesApi.list(id).catch(() => []),
      ]);
      setScope(scopeData);
      setStats({
        membersCount: members.length,
        rolesCount: roles.length,
        invitesCount: invites.length,
      });
      setActiveTab(
        (prev) => prev ?? (scopeData.type === "project" ? "assets" : "members"),
      );
    } catch (err: any) {
      setError(err.message || "加载失败");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchScope();
  }, [fetchScope]);

  const tabs = useMemo(() => {
    if (scope?.type === "project") {
      return [{ id: "assets" as TabId, label: "资产" }, ...baseTabs];
    }
    return baseTabs;
  }, [scope?.type]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorAlert message={error} />;
  if (!scope) return <ErrorAlert message="Scope 不存在" />;

  const handleDelete = async () => {
    const warning = scope.children?.length
      ? `该 Scope 下还有子项目，确定删除 "${scope.name}"？此操作不可恢复。`
      : `确定删除 "${scope.name}"？此操作不可恢复。`;
    if (!confirm(warning)) return;
    try {
      await adminScopesApi.remove(scope.id);
      navigate("/scopes");
    } catch {
      alert("删除失败");
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-slate-500">
        <Link to="/scopes" className="hover:text-blue-600 transition-colors">
          组织管理
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-medium">{scope.name}</span>
      </nav>

      {/* Header info card */}
      <Card>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 mb-3">
              <h1 className="text-xl font-bold text-slate-900">{scope.name}</h1>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded border ${scopeTypeBadgeClasses[scope.type]}`}
              >
                {scopeTypeLabels[scope.type]}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-slate-500">标识符</span>
                <div className="font-mono text-slate-900">{scope.slug}</div>
              </div>
              <div>
                <span className="text-slate-500">创建时间</span>
                <div className="text-slate-900">
                  {new Date(scope.created_at).toLocaleDateString()}
                </div>
              </div>
              <div className="col-span-2 sm:col-span-2">
                <span className="text-slate-500">描述</span>
                <div className="text-slate-900">
                  {scope.description || "无描述"}
                </div>
              </div>
            </div>
          </div>

          {scope.type !== "platform" && (
            <div className="flex items-center gap-2 shrink-0 ml-4">
              <button
                onClick={() => setShowEdit(true)}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              >
                编辑
              </button>
              <button
                onClick={handleDelete}
                className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                删除
              </button>
            </div>
          )}
        </div>

        {/* Stats bar */}
        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-6">
          <StatItem
            icon="members"
            label="成员"
            value={stats.membersCount}
            onClick={() => setActiveTab("members")}
          />
          <StatItem
            icon="roles"
            label="角色"
            value={stats.rolesCount}
            onClick={() => setActiveTab("roles")}
          />
          <StatItem
            icon="invites"
            label="邀请"
            value={stats.invitesCount}
            onClick={() => setActiveTab("invites")}
          />
        </div>
      </Card>

      {/* Children section (org → projects, platform → orgs) */}
      {scope.type !== "project" &&
        scope.children &&
        scope.children.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-700">
              {scope.type === "platform" ? "组织" : "子项目"}
              <span className="ml-1.5 text-slate-400 font-normal">
                ({scope.children.length})
              </span>
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {scope.children.map((child) => (
                <ChildCard key={child.id} child={child} />
              ))}
            </div>
          </div>
        )}

      {/* Functional tabs */}
      <div className="border-b border-slate-200">
        <div className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-slate-500 hover:text-slate-700"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === "roles" && <RolesTab scopeId={scope.id} mode="user" />}
      {activeTab === "members" && <MembersTab scopeId={scope.id} />}
      {activeTab === "invites" && <InvitesTab scopeId={scope.id} />}
      {activeTab === "assets" && scope.type === "project" && (
        <ProjectAssetsTab scopeId={scope.id} scopeName={scope.name} />
      )}

      {showEdit && (
        <EditScopeModal
          scope={scope}
          onClose={() => setShowEdit(false)}
          onSuccess={() => {
            setShowEdit(false);
            fetchScope();
          }}
        />
      )}
    </div>
  );
}

// ─── Stat Item ──────────────────────────────────────────────────────

const statIcons = {
  members:
    "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  roles:
    "M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z",
  invites:
    "M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1",
};

function StatItem({
  icon,
  label,
  value,
  onClick,
}: {
  icon: keyof typeof statIcons;
  label: string;
  value: number;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-2 text-sm text-slate-600 hover:text-blue-600 transition-colors group"
    >
      <svg
        className="w-4 h-4 text-slate-400 group-hover:text-blue-500 transition-colors"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d={statIcons[icon]}
        />
      </svg>
      <span className="font-semibold text-slate-900 group-hover:text-blue-600">
        {value}
      </span>
      <span>{label}</span>
    </button>
  );
}

// ─── Child Card (simplified, read-only) ─────────────────────────────

function ChildCard({ child }: { child: ScopeChild }) {
  return (
    <Link
      to={`/scopes/${child.id}`}
      className="group block rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-2 mb-1.5">
        <span
          className={`text-xs font-medium px-2 py-0.5 rounded border ${scopeTypeBadgeClasses[child.type]}`}
        >
          {scopeTypeLabels[child.type]}
        </span>
        <span className="text-xs font-mono text-slate-400 truncate">
          {child.slug}
        </span>
      </div>
      <h4 className="text-sm font-semibold text-slate-900 group-hover:text-blue-600 transition-colors">
        {child.name}
      </h4>
      {child.description && (
        <p className="text-xs text-slate-500 mt-1 line-clamp-2">
          {child.description}
        </p>
      )}
      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500">
        <span>{child.members_count ?? 0} 成员</span>
        <span>{child.roles_count ?? 0} 角色</span>
        <span className="ml-auto text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">
          详情 →
        </span>
      </div>
    </Link>
  );
}
