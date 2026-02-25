import type { ReactElement } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useDisconnect } from "wagmi";
import { useAuthStore } from "@/stores/auth";
import { useWalletSync } from "@/hooks/useWalletSync";
import type { UserRole } from "@/types";

interface NavItem {
  name: string;
  href: string;
  icon: (props: { className?: string }) => ReactElement;
  roles?: UserRole[];
  auth?: boolean;
  children?: Array<{ name: string; href: string; roles?: UserRole[] }>;
}

const navigation: NavItem[] = [
  { name: "首页", href: "/", icon: HomeIcon },
  { name: "DID 管理", href: "/did", icon: IdentificationIcon },
  {
    name: "节点管理",
    href: "/nodes",
    icon: ServerIcon,
    roles: ["admin", "institution"], // Only admin and institution see this menu
    children: [
      { name: "机构节点", href: "/nodes", roles: ["admin"] },
      { name: "入网申请", href: "/nodes/applications", roles: ["admin"] },
      { name: "提交申请", href: "/nodes/apply", roles: ["institution"] },
    ],
  },
  {
    name: "联盟管理",
    href: "/federation",
    icon: NetworkIcon,
    roles: ["admin"],
    children: [{ name: "治理投票", href: "/federation/votes" }],
  },
  {
    name: "资产",
    href: "/assets",
    icon: AssetIcon,
    children: [
      { name: "资产列表", href: "/assets" },
      {
        name: "资产登记",
        href: "/assets/register",
        roles: ["institution", "admin"],
      },
    ],
  },
  {
    name: "背书管理",
    href: "/endorsements",
    icon: EndorsementIcon,
    roles: ["institution", "expert", "admin"],
  },
  {
    name: "组织管理",
    href: "/scopes",
    icon: ScopeIcon,
    auth: true,
  },
  {
    name: "管理后台",
    href: "/admin",
    icon: AdminIcon,
    auth: true,
    roles: ["admin"],
    children: [
      { name: "身份类型", href: "/admin/identity-types" },
      { name: "Scope 管理", href: "/admin/scopes" },
      { name: "申请审批", href: "/admin/applications" },
    ],
  },
  { name: "设置", href: "/settings", icon: SettingsIcon, auth: true },
];

const didTools = [
  { name: "解析 DID", href: "/did/resolve" },
  { name: "密钥生成", href: "/did/tools/keygen" },
];

export function MainLayout() {
  const location = useLocation();
  const {
    identity,
    isLoggedIn,
    identityLevel,
    did,
    hasDID,
    logout,
    disconnectWallet,
    currentRole,
  } = useAuthStore();
  const disconnect = useDisconnect();

  // 同步钱包状态
  const { isConnected } = useWalletSync();

  const handleLogout = () => {
    disconnect.mutate();
    disconnectWallet();
    logout();
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Banner for identity upgrade prompts */}
      {isLoggedIn && identityLevel < 2 && (
        <div className="bg-blue-600 text-white text-sm py-2 px-4 text-center">
          {!isConnected && (
            <>
              连接钱包以解锁更多功能{" "}
              <Link to="/connect-wallet" className="underline font-medium">
                立即连接
              </Link>
            </>
          )}
          {isConnected && identityLevel === 1 && (
            <>
              创建 DID 以获得完整权限{" "}
              <Link to="/did/create" className="underline font-medium">
                立即创建
              </Link>
            </>
          )}
        </div>
      )}

      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-slate-200 min-h-screen sticky top-0 flex flex-col">
          {/* Logo */}
          <div className="h-16 flex items-center px-6 border-b border-slate-200">
            <Link to="/" className="text-xl font-bold text-slate-900">
              RDA Link
            </Link>
          </div>

          {/* Navigation */}
          <nav className="p-4 space-y-1 flex-1">
            {navigation
              .filter((item) => {
                if (item.auth && !isLoggedIn) return false;
                return import.meta.env.DEV || !item.roles || item.roles.includes(currentRole);
              })
              .map((item) => {
                const isActive =
                  location.pathname === item.href ||
                  (item.href !== "/" &&
                    location.pathname.startsWith(item.href));

                const visibleChildren =
                  item.children?.filter(
                    (child) =>
                      import.meta.env.DEV || !child.roles || child.roles.includes(currentRole),
                  ) || [];

                return (
                  <div key={item.name}>
                    <Link
                      to={item.href}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-blue-50 text-blue-700"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.name}
                    </Link>
                    {visibleChildren.length > 0 && (
                      <div className="ml-6 mt-0.5 space-y-0.5">
                        {visibleChildren.map((child) => {
                          const childActive =
                            location.pathname === child.href ||
                            (child.href !== "/" &&
                              location.pathname.startsWith(child.href + "/"));
                          return (
                            <Link
                              key={child.href}
                              to={child.href}
                              className={`block px-3 py-1.5 rounded-lg text-sm transition-colors ${
                                childActive
                                  ? "bg-blue-50 text-blue-700 font-medium"
                                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                              }`}
                            >
                              {child.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

            {/* DID Tools */}
            <div className="pt-4 mt-4 border-t border-slate-200">
              <div className="px-3 py-1 text-xs font-medium text-slate-400 uppercase tracking-wider">
                工具
              </div>
              {didTools.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* User Identity Card */}
          {isLoggedIn && (
            <div className="mx-4 mb-4 p-3 bg-slate-50 rounded-lg">
              <div className="text-xs text-slate-500 mb-2">我的身份</div>
              {hasDID && did ? (
                <Link
                  to={`/did/${encodeURIComponent(did)}`}
                  className="block group"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🆔</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-xs text-slate-700 truncate">
                        {did}
                      </div>
                      <div className="text-xs text-green-600">
                        Level {identityLevel}
                      </div>
                    </div>
                  </div>
                </Link>
              ) : isConnected ? (
                <Link
                  to="/did/create"
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                >
                  <span className="text-lg">🆔</span>
                  <span className="text-sm">创建 DID</span>
                </Link>
              ) : (
                <Link
                  to="/connect-wallet"
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
                >
                  <span className="text-lg">👛</span>
                  <span className="text-sm">连接钱包</span>
                </Link>
              )}
            </div>
          )}

          {/* Role Switcher (Dev Only) */}
          <div className="p-4 border-t border-slate-200">
            <RoleSwitcher />
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Header */}
          <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-10">
            <div className="text-sm text-slate-500">
              {/* Breadcrumb could go here */}
            </div>

            <div className="flex items-center gap-4">
              {/* Wallet Connect Button */}
              <ConnectButton
                accountStatus="address"
                chainStatus="icon"
                showBalance={false}
              />

              {/* User Menu */}
              {isLoggedIn ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-slate-600">{identity?.display_name}</span>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-slate-500 hover:text-slate-700"
                  >
                    退出
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
                >
                  登录
                </Link>
              )}
            </div>
          </header>

          {/* Page Content */}
          <main className="p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

// Simple icon components
function HomeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
      />
    </svg>
  );
}

function IdentificationIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
      />
    </svg>
  );
}

function SettingsIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
      />
    </svg>
  );
}

function ServerIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"
      />
    </svg>
  );
}

function NetworkIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"
      />
    </svg>
  );
}

function AssetIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function AdminIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"
      />
    </svg>
  );
}

function ScopeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
      />
    </svg>
  );
}

function EndorsementIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
      />
    </svg>
  );
}

// Role Switcher for development
function RoleSwitcher() {
  const { currentRole, setRole } = useAuthStore();
  const roles = [
    { id: "guest", name: "游客" },
    { id: "user", name: "普通用户" },
    { id: "expert", name: "专家" },
    { id: "institution", name: "机构管理员" },
    { id: "admin", name: "平台管理员" },
  ];

  return (
    <div className="space-y-2">
      <label className="text-xs font-medium text-slate-500 uppercase tracking-wider">
        身份切换 (开发)
      </label>
      <select
        value={currentRole}
        onChange={(e) => setRole(e.target.value as any)}
        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        {roles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.name}
          </option>
        ))}
      </select>
    </div>
  );
}
