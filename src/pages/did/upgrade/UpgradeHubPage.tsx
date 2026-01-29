/**
 * 能力升级中心
 *
 * 显示当前能力状态和可用的升级选项
 */

import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuthStore } from "@/stores/auth";
import {
  PrerequisiteGuard,
  CurrentCapabilities,
  AllCapabilities,
  CapabilityRow,
  CapabilityPreview,
} from "@/components/did";
import { SuccessAlert } from "@/components/ui";
import type { DIDCapability } from "@/types";

// ============================================================================
// 主组件
// ============================================================================

export function UpgradeHubPage() {
  return (
    <PrerequisiteGuard requireDID={false}>
      <UpgradeHubContent />
    </PrerequisiteGuard>
  );
}

// ============================================================================
// 内容组件
// ============================================================================

function UpgradeHubContent() {
  const location = useLocation();
  const { hasDID, did, capabilities } = useAuthStore();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // 处理来自其他页面的成功消息
  useEffect(() => {
    if (location.state?.success) {
      setSuccessMessage(location.state.success);
      // 清除 location state，防止刷新后重复显示
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // 没有 DID - 引导创建
  if (!hasDID) {
    return <NoDIDGuide />;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 成功提示 */}
      {successMessage && (
        <SuccessAlert
          message={successMessage}
          className="mb-6"
          onDismiss={() => setSuccessMessage(null)}
        />
      )}

      {/* 页头 */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">能力升级</h1>
        <p className="text-slate-500 mt-1">根据需求解锁更多功能和权限</p>
      </div>

      {/* 当前 DID */}
      <DIDInfoCard did={did!} />

      {/* 当前能力 */}
      <div className="mb-6">
        <CurrentCapabilities capabilities={capabilities} />
      </div>

      {/* 升级选项 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <UpgradeOptionCard
          icon="💰"
          iconBg="bg-blue-100"
          title="投资能力"
          description="完成 KYC 认证解锁"
          href="/did/upgrade/kyc"
          buttonText="开始 KYC 认证"
          buttonColor="bg-blue-600 hover:bg-blue-700"
          capabilities={["ASSET_INVEST", "ASSET_INVEST_ACCREDITED"]}
          currentCapabilities={capabilities}
        />

        <UpgradeOptionCard
          icon="✍️"
          iconBg="bg-purple-100"
          title="专家能力"
          description="完成资质认证解锁"
          href="/did/upgrade/expert"
          buttonText="申请专家资质"
          buttonColor="bg-purple-600 hover:bg-purple-700"
          capabilities={["AUDIT_ATTEST"]}
          currentCapabilities={capabilities}
        />
      </div>

      {/* 所有能力说明 */}
      <AllCapabilities currentCapabilities={capabilities} />
    </div>
  );
}

// ============================================================================
// 子组件：DID 信息卡片
// ============================================================================

function DIDInfoCard({ did }: { did: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mb-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-slate-500">当前 DID</div>
          <div className="font-mono text-slate-900">{did}</div>
        </div>
        <Link
          to={`/did/${encodeURIComponent(did)}`}
          className="text-sm text-blue-600 hover:text-blue-700"
        >
          查看详情 →
        </Link>
      </div>
    </div>
  );
}

// ============================================================================
// 子组件：升级选项卡片
// ============================================================================

interface UpgradeOptionCardProps {
  icon: string;
  iconBg: string;
  title: string;
  description: string;
  href: string;
  buttonText: string;
  buttonColor: string;
  capabilities: DIDCapability[];
  currentCapabilities: DIDCapability[];
}

function UpgradeOptionCard({
  icon,
  iconBg,
  title,
  description,
  href,
  buttonText,
  buttonColor,
  capabilities,
  currentCapabilities,
}: UpgradeOptionCardProps) {
  const hasCapability = (cap: DIDCapability) =>
    currentCapabilities.includes(cap);
  const allUnlocked = capabilities.every(hasCapability);
  const someUnlocked = capabilities.some(hasCapability);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      {/* 标题 */}
      <div className="flex items-center gap-3 mb-4">
        <div
          className={`w-12 h-12 ${iconBg} rounded-xl flex items-center justify-center text-2xl`}
        >
          {icon}
        </div>
        <div>
          <h3 className="font-semibold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-500">{description}</p>
        </div>
      </div>

      {/* 能力列表 */}
      <div className="space-y-2 mb-4">
        {capabilities.map((cap) => (
          <CapabilityRow
            key={cap}
            capability={cap}
            unlocked={hasCapability(cap)}
          />
        ))}
      </div>

      {/* 操作按钮 */}
      {allUnlocked ? (
        <div className="p-3 bg-green-50 rounded-lg text-green-700 text-sm text-center">
          ✓ 已全部解锁
        </div>
      ) : (
        <Link
          to={href}
          className={`block w-full py-2 text-center text-white rounded-lg transition-colors ${buttonColor}`}
        >
          {someUnlocked ? "继续升级" : buttonText}
        </Link>
      )}
    </div>
  );
}

// ============================================================================
// 子组件：没有 DID 引导
// ============================================================================

function NoDIDGuide() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">🆔</div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            创建 DID 以升级能力
          </h1>
          <p className="text-slate-500">
            您尚未创建 DID，创建后将自动获得基础能力，之后可进一步升级
          </p>
        </div>

        {/* 基础能力预览 */}
        <div className="bg-green-50 rounded-xl p-4 mb-6">
          <h3 className="font-medium text-green-800 mb-3">
            创建 DID 后立即获得：
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <CapabilityPreview capability="TICKET_REQUEST" />
            <CapabilityPreview capability="ASSET_VIEW" />
          </div>
        </div>

        {/* 可升级能力预览 */}
        <div className="bg-slate-50 rounded-xl p-4 mb-6">
          <h3 className="font-medium text-slate-800 mb-3">之后可升级解锁：</h3>
          <div className="grid grid-cols-2 gap-3">
            <CapabilityPreview capability="ASSET_INVEST" locked />
            <CapabilityPreview capability="AUDIT_ATTEST" locked />
            <CapabilityPreview capability="ASSET_INVEST_ACCREDITED" locked />
          </div>
        </div>

        <div className="text-center">
          <Link
            to="/did/create"
            className="inline-block px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
          >
            创建 DID
          </Link>
        </div>
      </div>
    </div>
  );
}
