import { useState } from "react";
import type { NodeStatus, NodeRole } from "@/types/node";
import { NODE_STATUS_CONFIG, NODE_ROLE_CONFIG } from "@/constants/nodes";

interface NodeFiltersProps {
  statusFilter: NodeStatus[];
  roleFilter: NodeRole[];
  searchQuery: string;
  onStatusChange: (statuses: NodeStatus[]) => void;
  onRoleChange: (roles: NodeRole[]) => void;
  onSearchChange: (query: string) => void;
  className?: string;
}

export function NodeFilters({
  statusFilter,
  roleFilter,
  searchQuery,
  onStatusChange,
  onRoleChange,
  onSearchChange,
  className = "",
}: NodeFiltersProps) {
  const [statusOpen, setStatusOpen] = useState(false);
  const [roleOpen, setRoleOpen] = useState(false);

  const statusOptions: NodeStatus[] = [
    "ONLINE",
    "OFFLINE",
    "PENDING",
    "SUSPENDED",
    "DEACTIVATED",
  ];
  const roleOptions: NodeRole[] = ["ISSUER", "AUDITOR", "CUSTODIAN"];

  const toggleStatus = (status: NodeStatus) => {
    if (statusFilter.includes(status)) {
      onStatusChange(statusFilter.filter((s) => s !== status));
    } else {
      onStatusChange([...statusFilter, status]);
    }
  };

  const toggleRole = (role: NodeRole) => {
    if (roleFilter.includes(role)) {
      onRoleChange(roleFilter.filter((r) => r !== role));
    } else {
      onRoleChange([...roleFilter, role]);
    }
  };

  return (
    <div className={`flex items-center gap-4 ${className}`}>
      {/* Status Filter */}
      <div className="relative">
        <button
          onClick={() => {
            setStatusOpen(!statusOpen);
            setRoleOpen(false);
          }}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm hover:border-slate-300 flex items-center gap-2"
        >
          状态
          {statusFilter.length > 0 && (
            <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-xs">
              {statusFilter.length}
            </span>
          )}
          <svg
            className="w-4 h-4 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {statusOpen && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg z-10 py-1">
            {statusOptions.map((status) => (
              <label
                key={status}
                className="flex items-center px-3 py-2 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={statusFilter.includes(status)}
                  onChange={() => toggleStatus(status)}
                  className="mr-2 rounded border-slate-300"
                />
                <span className={`text-sm ${NODE_STATUS_CONFIG[status].color}`}>
                  {NODE_STATUS_CONFIG[status].label}
                </span>
              </label>
            ))}
            {statusFilter.length > 0 && (
              <button
                onClick={() => onStatusChange([])}
                className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-slate-50 border-t border-slate-100"
              >
                清除筛选
              </button>
            )}
          </div>
        )}
      </div>

      {/* Role Filter */}
      <div className="relative">
        <button
          onClick={() => {
            setRoleOpen(!roleOpen);
            setStatusOpen(false);
          }}
          className="px-3 py-2 border border-slate-200 rounded-lg text-sm hover:border-slate-300 flex items-center gap-2"
        >
          角色
          {roleFilter.length > 0 && (
            <span className="bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded text-xs">
              {roleFilter.length}
            </span>
          )}
          <svg
            className="w-4 h-4 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {roleOpen && (
          <div className="absolute top-full left-0 mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-lg z-10 py-1">
            {roleOptions.map((role) => (
              <label
                key={role}
                className="flex items-center px-3 py-2 hover:bg-slate-50 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={roleFilter.includes(role)}
                  onChange={() => toggleRole(role)}
                  className="mr-2 rounded border-slate-300"
                />
                <span className={`text-sm ${NODE_ROLE_CONFIG[role].color}`}>
                  {NODE_ROLE_CONFIG[role].label}
                </span>
              </label>
            ))}
            {roleFilter.length > 0 && (
              <button
                onClick={() => onRoleChange([])}
                className="w-full text-left px-3 py-2 text-sm text-blue-600 hover:bg-slate-50 border-t border-slate-100"
              >
                清除筛选
              </button>
            )}
          </div>
        )}
      </div>

      {/* Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜索节点名称或 DID..."
            className="w-full px-3 py-2 pl-9 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </div>

      {/* Click outside handler */}
      {(statusOpen || roleOpen) && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => {
            setStatusOpen(false);
            setRoleOpen(false);
          }}
        />
      )}
    </div>
  );
}
