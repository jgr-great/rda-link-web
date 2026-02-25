/**
 * KYC 认证升级页面
 *
 * 引导用户完成 KYC 认证以解锁投资能力
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSignMessage } from "wagmi";
import { useAuthStore } from "@/stores/auth";
import { capabilitiesApi, didApi } from "@/api";
import { buildSigningMessage } from "@/lib/signing";
import { PrerequisiteGuard, CapabilityRow } from "@/components/did";
import { ErrorAlert } from "@/components/ui";
import { KYC_LEVELS } from "@/constants";
import type { DIDCapability, KYCLevel } from "@/types";

// ============================================================================
// 主组件
// ============================================================================

export function KYCUpgradePage() {
  return (
    <PrerequisiteGuard>
      <KYCUpgradeContent />
    </PrerequisiteGuard>
  );
}

// ============================================================================
// 内容组件
// ============================================================================

function KYCUpgradeContent() {
  const navigate = useNavigate();
  const { did, capabilities, updateCapabilities, updateUser } = useAuthStore();
  const signMessage = useSignMessage();

  const [selectedLevel, setSelectedLevel] = useState<KYCLevel>("STANDARD");
  const [step, setStep] = useState<"select" | "confirm">("select");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const hasCapability = (cap: DIDCapability) => capabilities.includes(cap);
  const allInvestUnlocked =
    hasCapability("ASSET_INVEST") && hasCapability("ASSET_INVEST_ACCREDITED");

  // 已全部解锁
  if (allInvestUnlocked) {
    return <AlreadyUnlockedView />;
  }

  const handleStartKYC = async () => {
    setLoading(true);
    setError("");

    try {
      // 1. 构建签名消息
      const { message, timestamp } = buildSigningMessage({
        action: "KYC_UPGRADE",
        did: did!,
        extra: {
          "KYC Level": selectedLevel,
        },
      });

      // 2. 请求钱包签名
      const signature = await signMessage.mutateAsync({ message });

      // 3. 发起 KYC 认证（Mock 模式下会自动完成）
      await capabilitiesApi.startKYC({ level: selectedLevel });

      // 4. 更新能力
      const newCapabilities: DIDCapability[] = [...capabilities];
      if (!newCapabilities.includes("ASSET_INVEST")) {
        newCapabilities.push("ASSET_INVEST");
      }
      if (
        selectedLevel === "ACCREDITED" &&
        !newCapabilities.includes("ASSET_INVEST_ACCREDITED")
      ) {
        newCapabilities.push("ASSET_INVEST_ACCREDITED");
      }

      // 5. 更新 DID Document
      await didApi.update(did!, {
        updateNatp: {
          capabilities: newCapabilities,
        },
        signature,
        signedAt: timestamp,
      });

      // 6. 更新本地状态
      updateCapabilities(newCapabilities);
      updateUser({ kycStatus: "VERIFIED", kycLevel: selectedLevel });

      // 7. 跳转回升级中心
      navigate("/did/upgrade", {
        state: { success: `KYC ${selectedLevel} 认证成功！已解锁投资能力。` },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes("User rejected")) {
        setError("您取消了签名");
      } else {
        setError(message || "KYC 认证失败");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* 页头 */}
      <div className="mb-6">
        <Link
          to="/did/upgrade"
          className="text-sm text-blue-600 hover:text-blue-700 mb-2 inline-block"
        >
          ← 返回能力升级
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">KYC 认证</h1>
        <p className="text-slate-500 mt-1">完成身份认证以解锁投资能力</p>
      </div>

      {/* 错误提示 */}
      {error && <ErrorAlert message={error} className="mb-4" />}

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        {step === "select" && (
          <KYCLevelSelection
            selectedLevel={selectedLevel}
            onSelect={setSelectedLevel}
            currentCapabilities={capabilities}
            onContinue={() => setStep("confirm")}
          />
        )}

        {step === "confirm" && (
          <KYCConfirmation
            level={selectedLevel}
            loading={loading}
            onBack={() => setStep("select")}
            onConfirm={handleStartKYC}
          />
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 子组件：等级选择
// ============================================================================

interface KYCLevelSelectionProps {
  selectedLevel: KYCLevel;
  onSelect: (level: KYCLevel) => void;
  currentCapabilities: DIDCapability[];
  onContinue: () => void;
}

function KYCLevelSelection({
  selectedLevel,
  onSelect,
  currentCapabilities,
  onContinue,
}: KYCLevelSelectionProps) {
  const hasCapability = (cap: DIDCapability) =>
    currentCapabilities.includes(cap);

  return (
    <>
      <h2 className="text-lg font-semibold text-slate-900 mb-4">
        选择认证等级
      </h2>

      <div className="space-y-3 mb-6">
        {KYC_LEVELS.map((level) => {
          const allUnlocked = level.capabilities.every(hasCapability);

          return (
            <label
              key={level.value}
              className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                selectedLevel === level.value
                  ? "border-blue-500 bg-blue-50"
                  : "border-slate-200 hover:border-slate-300"
              } ${allUnlocked ? "opacity-50 cursor-not-allowed" : ""}`}
            >
              <input
                type="radio"
                name="kyc-level"
                value={level.value}
                checked={selectedLevel === level.value}
                onChange={() => !allUnlocked && onSelect(level.value)}
                disabled={allUnlocked}
                className="mt-1"
              />
              <div className="flex-1">
                <div className="font-medium text-slate-900">
                  {level.label}
                  {allUnlocked && (
                    <span className="ml-2 text-green-600 text-sm">
                      ✓ 已解锁
                    </span>
                  )}
                </div>
                <p className="text-sm text-slate-500">{level.description}</p>
                <div className="flex gap-2 mt-2">
                  {level.capabilities.map((cap) => (
                    <CapabilityRow
                      key={cap}
                      capability={cap}
                      unlocked={hasCapability(cap)}
                    />
                  ))}
                </div>
              </div>
            </label>
          );
        })}
      </div>

      <button
        onClick={onContinue}
        className="w-full py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        继续
      </button>
    </>
  );
}

// ============================================================================
// 子组件：确认页面
// ============================================================================

interface KYCConfirmationProps {
  level: KYCLevel;
  loading: boolean;
  onBack: () => void;
  onConfirm: () => void;
}

function KYCConfirmation({
  level,
  loading,
  onBack,
  onConfirm,
}: KYCConfirmationProps) {
  const levelConfig = KYC_LEVELS.find((l) => l.value === level)!;

  return (
    <>
      <h2 className="text-lg font-semibold text-slate-900 mb-4">确认认证</h2>

      <div className="bg-slate-50 rounded-lg p-4 mb-6">
        <div className="flex justify-between py-2 border-b border-slate-200">
          <span className="text-slate-500">认证等级</span>
          <span className="font-medium text-slate-900">
            {levelConfig.label}
          </span>
        </div>
        <div className="flex justify-between py-2">
          <span className="text-slate-500">认证要求</span>
          <span className="text-slate-900">{levelConfig.description}</span>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <div className="flex gap-2">
          <span className="text-amber-500">⚠️</span>
          <div className="text-sm text-amber-800">
            <p className="font-medium">签名说明</p>
            <p>
              点击确认后，钱包将弹出签名请求。此签名用于授权 KYC
              认证，不会发起任何链上交易。
            </p>
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={loading}
          className="flex-1 py-3 border border-slate-200 text-slate-700 font-medium rounded-lg hover:bg-slate-50 disabled:opacity-50 transition-colors"
        >
          返回
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? "处理中..." : "确认并签名"}
        </button>
      </div>
    </>
  );
}

// ============================================================================
// 子组件：已解锁视图
// ============================================================================

function AlreadyUnlockedView() {
  return (
    <div className="max-w-md mx-auto text-center py-16">
      <div className="text-5xl mb-4">✅</div>
      <h1 className="text-xl font-bold text-slate-900 mb-2">
        投资能力已全部解锁
      </h1>
      <p className="text-slate-500 mb-6">您已完成最高等级的 KYC 认证</p>
      <Link
        to="/did/upgrade"
        className="inline-block px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
      >
        返回能力升级
      </Link>
    </div>
  );
}
