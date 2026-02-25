/**
 * 能力列表组件
 *
 * 用于展示多个能力的网格或列表
 */

import { capabilityInfo } from "@/services/mock/data";
import { CapabilityCard, CapabilityRow } from "./CapabilityCard";
import type { DIDCapability } from "@/types";

// ============================================================================
// 当前能力网格
// ============================================================================

interface CurrentCapabilitiesProps {
  capabilities: DIDCapability[];
  title?: string;
  emptyMessage?: string;
}

export function CurrentCapabilities({
  capabilities,
  title = "当前能力",
  emptyMessage = "暂无能力",
}: CurrentCapabilitiesProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">{title}</h2>
      {capabilities.length === 0 ? (
        <p className="text-slate-500">{emptyMessage}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {capabilities.map((cap) => {
            const info = capabilityInfo[cap];
            if (!info) return null;
            return (
              <div
                key={cap}
                className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg"
              >
                <span className="text-2xl">{info.icon}</span>
                <div>
                  <div className="font-medium text-green-800">{info.name}</div>
                  <div className="text-sm text-green-600">
                    {info.description}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 所有能力说明
// ============================================================================

interface AllCapabilitiesProps {
  currentCapabilities: DIDCapability[];
  title?: string;
}

export function AllCapabilities({
  currentCapabilities,
  title = "所有能力说明",
}: AllCapabilitiesProps) {
  const hasCapability = (cap: DIDCapability) =>
    currentCapabilities.includes(cap);

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">{title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.keys(capabilityInfo).map((key) => (
          <CapabilityCard
            key={key}
            capability={key as DIDCapability}
            unlocked={hasCapability(key as DIDCapability)}
          />
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// 能力升级预览
// ============================================================================

interface UpgradePreviewProps {
  baseCapabilities: DIDCapability[];
  upgradeCapabilities: DIDCapability[];
  baseTitle?: string;
  upgradeTitle?: string;
}

export function UpgradePreview({
  baseCapabilities,
  upgradeCapabilities,
  baseTitle = "创建 DID 后立即获得",
  upgradeTitle = "之后可升级解锁",
}: UpgradePreviewProps) {
  return (
    <>
      <div className="bg-green-50 rounded-xl p-4 mb-6">
        <h3 className="font-medium text-green-800 mb-3">{baseTitle}</h3>
        <div className="grid grid-cols-2 gap-3">
          {baseCapabilities.map((cap) => (
            <CapabilityRow key={cap} capability={cap} unlocked={false} />
          ))}
        </div>
      </div>

      <div className="bg-slate-50 rounded-xl p-4 mb-6">
        <h3 className="font-medium text-slate-800 mb-3">{upgradeTitle}</h3>
        <div className="grid grid-cols-2 gap-3">
          {upgradeCapabilities.map((cap) => (
            <CapabilityCard
              key={cap}
              capability={cap}
              unlocked={false}
              locked
            />
          ))}
        </div>
      </div>
    </>
  );
}
