/**
 * 专家资质认证页面
 *
 * 引导用户完成专家资质认证以解锁签发证明能力
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSignMessage } from "wagmi";
import { useAuthStore } from "@/stores/auth";
import { capabilitiesApi, didApi } from "@/api";
import { buildSigningMessage } from "@/lib/signing";
import { PrerequisiteGuard, CapabilityRow } from "@/components/did";
import type { DIDCapability } from "@/types";

// ============================================================================
// 专家类型配置
// ============================================================================

type ExpertType = "LEGAL" | "FINANCIAL" | "TECHNICAL" | "VALUATION";

const EXPERT_TYPES: {
  value: ExpertType;
  label: string;
  description: string;
  licenseExample: string;
}[] = [
  {
    value: "LEGAL",
    label: "法律专家",
    description: "律师、法务顾问",
    licenseExample: "律师执业证号",
  },
  {
    value: "FINANCIAL",
    label: "财务专家",
    description: "CPA、CFA 等持证人",
    licenseExample: "CPA 证书编号",
  },
  {
    value: "TECHNICAL",
    label: "技术专家",
    description: "技术评审、安全审计",
    licenseExample: "专业资质证书编号",
  },
  {
    value: "VALUATION",
    label: "估值专家",
    description: "资产评估师",
    licenseExample: "评估师证书编号",
  },
];

// ============================================================================
// 主组件
// ============================================================================

export function ExpertUpgradePage() {
  return (
    <PrerequisiteGuard>
      <ExpertUpgradeContent />
    </PrerequisiteGuard>
  );
}

// ============================================================================
// 内容组件
// ============================================================================

function ExpertUpgradeContent() {
  const navigate = useNavigate();
  const { did, capabilities, updateCapabilities } = useAuthStore();
  const signMessage = useSignMessage();

  const [expertType, setExpertType] = useState<ExpertType>("LEGAL");
  const [licenseNumber, setLicenseNumber] = useState("");
  const [step, setStep] = useState<"form" | "confirm">("form");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const hasCapability = (cap: DIDCapability) => capabilities.includes(cap);

  // 已解锁
  if (hasCapability("AUDIT_ATTEST")) {
    return <AlreadyUnlockedView />;
  }

  const handleSubmit = async () => {
    if (!licenseNumber.trim()) {
      setError("请输入证书编号");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1. 构建签名消息
      const { message, timestamp } = buildSigningMessage({
        action: "EXPERT_APPLY",
        did: did!,
        extra: {
          "Expert Type": expertType,
          "License Number": licenseNumber,
        },
      });

      // 2. 请求钱包签名
      const signature = await signMessage.mutateAsync({ message });

      // 3. 申请专家资质（Mock 模式下会自动批准）
      await capabilitiesApi.applyExpert({
        expertType,
        licenseNumber,
      });

      // 4. 更新能力
      const newCapabilities: DIDCapability[] = [...capabilities];
      if (!newCapabilities.includes("AUDIT_ATTEST")) {
        newCapabilities.push("AUDIT_ATTEST");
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

      // 7. 跳转回升级中心
      navigate("/did/upgrade", {
        state: { success: "专家资质认证成功！已解锁签发证明能力。" },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      if (message.includes("User rejected")) {
        setError("您取消了签名");
      } else {
        setError(message || "专家认证失败");
      }
    } finally {
      setLoading(false);
    }
  };

  const selectedExpert = EXPERT_TYPES.find((e) => e.value === expertType)!;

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
        <h1 className="text-2xl font-bold text-slate-900">专家资质认证</h1>
        <p className="text-slate-500 mt-1">完成资质认证以解锁签发证明能力</p>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex gap-2">
          <span>❌</span>
          <span>{error}</span>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        {step === "form" && (
          <ExpertForm
            expertType={expertType}
            onExpertTypeChange={setExpertType}
            licenseNumber={licenseNumber}
            onLicenseNumberChange={setLicenseNumber}
            onContinue={() => setStep("confirm")}
          />
        )}

        {step === "confirm" && (
          <ExpertConfirmation
            expertType={selectedExpert}
            licenseNumber={licenseNumber}
            loading={loading}
            onBack={() => setStep("form")}
            onConfirm={handleSubmit}
          />
        )}
      </div>

      {/* 将解锁的能力 */}
      <div className="mt-6 bg-white rounded-xl border border-slate-200 p-6">
        <h3 className="font-semibold text-slate-900 mb-3">认证后将解锁</h3>
        <CapabilityRow
          capability="AUDIT_ATTEST"
          unlocked={false}
          showDescription
        />
      </div>
    </div>
  );
}

// ============================================================================
// 子组件：专家表单
// ============================================================================

interface ExpertFormProps {
  expertType: ExpertType;
  onExpertTypeChange: (type: ExpertType) => void;
  licenseNumber: string;
  onLicenseNumberChange: (value: string) => void;
  onContinue: () => void;
}

function ExpertForm({
  expertType,
  onExpertTypeChange,
  licenseNumber,
  onLicenseNumberChange,
  onContinue,
}: ExpertFormProps) {
  const selectedExpert = EXPERT_TYPES.find((e) => e.value === expertType)!;

  return (
    <>
      <h2 className="text-lg font-semibold text-slate-900 mb-4">
        填写资质信息
      </h2>

      <div className="space-y-4 mb-6">
        {/* 专家类型选择 */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            专业类型
          </label>
          <div className="grid grid-cols-2 gap-2">
            {EXPERT_TYPES.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => onExpertTypeChange(type.value)}
                className={`p-3 text-left rounded-lg border transition-colors ${
                  expertType === type.value
                    ? "border-purple-500 bg-purple-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="font-medium text-slate-900">{type.label}</div>
                <div className="text-sm text-slate-500">{type.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* 证书编号 */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            {selectedExpert.licenseExample}
          </label>
          <input
            type="text"
            value={licenseNumber}
            onChange={(e) => onLicenseNumberChange(e.target.value)}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            placeholder={`请输入${selectedExpert.licenseExample}`}
          />
        </div>
      </div>

      <button
        onClick={onContinue}
        disabled={!licenseNumber.trim()}
        className="w-full py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        继续
      </button>
    </>
  );
}

// ============================================================================
// 子组件：确认页面
// ============================================================================

interface ExpertConfirmationProps {
  expertType: (typeof EXPERT_TYPES)[number];
  licenseNumber: string;
  loading: boolean;
  onBack: () => void;
  onConfirm: () => void;
}

function ExpertConfirmation({
  expertType,
  licenseNumber,
  loading,
  onBack,
  onConfirm,
}: ExpertConfirmationProps) {
  return (
    <>
      <h2 className="text-lg font-semibold text-slate-900 mb-4">确认提交</h2>

      <div className="bg-slate-50 rounded-lg p-4 mb-6">
        <div className="flex justify-between py-2 border-b border-slate-200">
          <span className="text-slate-500">专业类型</span>
          <span className="font-medium text-slate-900">{expertType.label}</span>
        </div>
        <div className="flex justify-between py-2">
          <span className="text-slate-500">证书编号</span>
          <span className="font-mono text-slate-900">{licenseNumber}</span>
        </div>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
        <div className="flex gap-2">
          <span className="text-amber-500">⚠️</span>
          <div className="text-sm text-amber-800">
            <p className="font-medium">审核说明</p>
            <p>
              提交后将进入审核流程，审核通过后自动解锁专家能力。此签名用于授权申请，不会发起链上交易。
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
          className="flex-1 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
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
      <h1 className="text-xl font-bold text-slate-900 mb-2">专家能力已解锁</h1>
      <p className="text-slate-500 mb-6">您已完成专家资质认证</p>
      <Link
        to="/did/upgrade"
        className="inline-block px-6 py-2.5 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700"
      >
        返回能力升级
      </Link>
    </div>
  );
}
