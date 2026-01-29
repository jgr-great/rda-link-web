import { useState } from "react";
import { Link } from "react-router-dom";
import { useConnection, useSignMessage } from "wagmi";
import { useAuthStore } from "@/stores/auth";
import { didApi } from "@/api";
import { buildSigningMessage, previewDIDIdentifier } from "@/lib/signing";
import { PrerequisiteGuard, CapabilityBadge } from "@/components/did";
import {
  ErrorAlert,
  LoadingSpinner,
  InfoCard,
  ConfirmRow,
} from "@/components/ui";
import { INITIAL_CAPABILITIES } from "@/constants";

// ============================================================================
// 类型定义
// ============================================================================

type CreationStep = "intro" | "confirm" | "signing" | "success";

interface CreationState {
  step: CreationStep;
  loading: boolean;
  error: string;
  createdDID: string | null;
}

// ============================================================================
// 主组件
// ============================================================================

export function DIDCreatePage() {
  return (
    <PrerequisiteGuard requireDID={false}>
      <DIDCreateContent />
    </PrerequisiteGuard>
  );
}

// ============================================================================
// 内容组件
// ============================================================================

function DIDCreateContent() {
  const { hasDID, did, setDID } = useAuthStore();
  const { address } = useConnection();
  const signMessage = useSignMessage();

  const [state, setState] = useState<CreationState>({
    step: "intro",
    loading: false,
    error: "",
    createdDID: null,
  });

  // 计算 DID 预览
  const didPreview = address
    ? `did:natp:user:${previewDIDIdentifier(address)}`
    : null;

  // 已有 DID - 显示已有提示
  if (hasDID && did) {
    return <AlreadyHasDID did={did} />;
  }

  // 未连接钱包（理论上不会到达这里，因为 PrerequisiteGuard 会拦截）
  if (!address) {
    return null;
  }

  // ============================================================================
  // 事件处理
  // ============================================================================

  const handleStartCreation = () => {
    setState((s) => ({ ...s, step: "confirm", error: "" }));
  };

  const handleConfirmAndSign = async () => {
    setState((s) => ({ ...s, step: "signing", loading: true, error: "" }));

    try {
      // 1. 构建签名消息
      const { message, timestamp } = buildSigningMessage({
        action: "DID_CREATE",
        walletAddress: address,
        extra: {
          "Preview DID": didPreview!,
          "Initial Role": "INVESTOR",
        },
      });

      // 2. 请求钱包签名
      const signature = await signMessage.mutateAsync({ message });

      // 3. 调用 API 创建 DID
      const result = await didApi.register({
        namespace: "user",
        publicKeyJwk: {}, // 后端从签名恢复公钥
        signature,
        signedAt: timestamp,
        natp: {
          role: "INVESTOR",
          capabilities: INITIAL_CAPABILITIES,
        },
      });

      // 4. 更新状态
      setDID(result.did, result.document);
      setState((s) => ({
        ...s,
        step: "success",
        loading: false,
        createdDID: result.did,
      }));
    } catch (err) {
      const errorMessage = parseError(err);
      setState((s) => ({
        ...s,
        step: "confirm",
        loading: false,
        error: errorMessage,
      }));
    }
  };

  const handleBack = () => {
    setState((s) => ({ ...s, step: "intro", error: "" }));
  };

  // ============================================================================
  // 渲染
  // ============================================================================

  return (
    <div className="max-w-2xl mx-auto">
      {/* 进度指示器 */}
      <ProgressIndicator currentStep={state.step} />

      {/* 主要内容区 */}
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        {/* 错误提示 */}
        {state.error && <ErrorAlert message={state.error} className="mb-6" />}

        {/* 步骤内容 */}
        {state.step === "intro" && (
          <IntroStep
            address={address}
            didPreview={didPreview!}
            onNext={handleStartCreation}
          />
        )}

        {(state.step === "confirm" || state.step === "signing") && (
          <ConfirmStep
            address={address}
            didPreview={didPreview!}
            loading={state.loading}
            onConfirm={handleConfirmAndSign}
            onBack={handleBack}
          />
        )}

        {state.step === "success" && <SuccessStep did={state.createdDID!} />}
      </div>
    </div>
  );
}

// ============================================================================
// 子组件：进度指示器
// ============================================================================

const STEPS: { key: CreationStep; label: string }[] = [
  { key: "intro", label: "了解" },
  { key: "confirm", label: "确认" },
  { key: "signing", label: "签名" },
  { key: "success", label: "完成" },
];

function ProgressIndicator({ currentStep }: { currentStep: CreationStep }) {
  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="flex items-center justify-center gap-2 mb-8">
      {STEPS.map((step, index) => (
        <div key={step.key} className="flex items-center">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
              index < currentIndex
                ? "bg-green-500 text-white"
                : index === currentIndex
                  ? "bg-blue-600 text-white"
                  : "bg-slate-200 text-slate-500"
            }`}
          >
            {index < currentIndex ? "✓" : index + 1}
          </div>
          {index < STEPS.length - 1 && (
            <div
              className={`w-12 h-0.5 transition-colors ${
                index < currentIndex ? "bg-green-500" : "bg-slate-200"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// 子组件：介绍步骤
// ============================================================================

interface IntroStepProps {
  address: string;
  didPreview: string;
  onNext: () => void;
}

function IntroStep({ address, didPreview, onNext }: IntroStepProps) {
  return (
    <div className="text-center">
      <div className="text-5xl mb-4">🆔</div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">创建您的 DID</h1>
      <p className="text-slate-500 mb-6">
        基于您连接的钱包地址创建去中心化身份
      </p>

      {/* 钱包信息 */}
      <InfoCard label="当前钱包" className="mb-4">
        <code className="text-slate-900 break-all">{address}</code>
      </InfoCard>

      {/* DID 预览 */}
      <InfoCard label="将创建的 DID" variant="primary" className="mb-6">
        <code className="text-blue-700 break-all">{didPreview}</code>
      </InfoCard>

      {/* 创建说明 */}
      <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left">
        <h3 className="font-medium text-slate-900 mb-3">钱包派生模式</h3>
        <ul className="text-sm text-slate-600 space-y-2">
          <li className="flex gap-2">
            <span className="text-green-500">✓</span>
            <span>使用钱包签名验证身份，无需管理额外私钥</span>
          </li>
          <li className="flex gap-2">
            <span className="text-green-500">✓</span>
            <span>DID 与钱包地址绑定，钱包即身份</span>
          </li>
          <li className="flex gap-2">
            <span className="text-green-500">✓</span>
            <span>支持后续添加独立密钥（高级功能）</span>
          </li>
        </ul>
      </div>

      {/* 初始能力 */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 text-left">
        <h3 className="font-medium text-green-800 mb-2">初始能力</h3>
        <div className="flex flex-wrap gap-2">
          <CapabilityBadge capability="TICKET_REQUEST" />
          <CapabilityBadge capability="ASSET_VIEW" />
        </div>
        <p className="text-sm text-green-700 mt-2">
          创建后可通过 KYC 认证解锁更多能力
        </p>
      </div>

      <button
        onClick={onNext}
        className="w-full px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
      >
        开始创建
      </button>
    </div>
  );
}

// ============================================================================
// 子组件：确认步骤
// ============================================================================

interface ConfirmStepProps {
  address: string;
  didPreview: string;
  loading: boolean;
  onConfirm: () => void;
  onBack: () => void;
}

function ConfirmStep({
  address,
  didPreview,
  loading,
  onConfirm,
  onBack,
}: ConfirmStepProps) {
  return (
    <div>
      <div className="text-center mb-6">
        <div className="text-5xl mb-4">✍️</div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">确认并签名</h2>
        <p className="text-slate-500">请使用钱包签名以证明您是该地址的所有者</p>
      </div>

      {/* 确认信息 */}
      <div className="space-y-3 mb-6">
        <ConfirmRow label="DID" value={didPreview} mono />
        <ConfirmRow label="钱包地址" value={address} mono />
        <ConfirmRow label="初始角色" value="INVESTOR (投资人)" />
        <ConfirmRow label="初始能力" value="申请访问、查看资产" />
      </div>

      {/* 签名说明 */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
        <div className="flex gap-2">
          <span className="text-amber-500">⚠️</span>
          <div className="text-sm text-amber-800">
            <p className="font-medium">签名说明</p>
            <p>
              点击确认后，钱包将弹出签名请求。此签名仅用于验证身份，不会发起任何链上交易或转账。
            </p>
          </div>
        </div>
      </div>

      {/* 操作按钮 */}
      <div className="flex gap-3">
        <button
          onClick={onBack}
          disabled={loading}
          className="flex-1 px-6 py-3 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 disabled:opacity-50 transition-colors"
        >
          返回
        </button>
        <button
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <LoadingSpinner size="sm" />
              等待签名...
            </span>
          ) : (
            "确认并签名"
          )}
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 子组件：成功步骤
// ============================================================================

function SuccessStep({ did }: { did: string }) {
  return (
    <div className="text-center">
      <div className="text-5xl mb-4">🎉</div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">DID 创建成功！</h2>
      <p className="text-slate-500 mb-6">您的去中心化身份已成功注册</p>

      {/* DID 显示 */}
      <div className="p-4 bg-green-50 border border-green-200 rounded-xl mb-6">
        <code className="text-sm break-all text-green-800">{did}</code>
      </div>

      {/* 当前能力 */}
      <div className="bg-slate-50 rounded-xl p-4 mb-6 text-left">
        <h3 className="font-medium text-slate-900 mb-2">当前能力</h3>
        <ul className="text-sm text-slate-600 space-y-1">
          <li>🎫 申请访问 (TICKET_REQUEST)</li>
          <li>👁️ 查看资产 (ASSET_VIEW)</li>
        </ul>
        <p className="text-sm text-slate-500 mt-3">
          如需投资资产或签发证明，请升级能力。
        </p>
      </div>

      {/* 操作按钮 */}
      <div className="flex gap-3 justify-center">
        <Link
          to={`/did/${encodeURIComponent(did)}`}
          className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
        >
          查看详情
        </Link>
        <Link
          to="/did/upgrade"
          className="px-6 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-lg hover:bg-slate-200 transition-colors"
        >
          升级能力
        </Link>
      </div>
    </div>
  );
}

// ============================================================================
// 子组件：已有 DID
// ============================================================================

function AlreadyHasDID({ did }: { did: string }) {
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

// ============================================================================
// 工具函数
// ============================================================================

function parseError(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (message.includes("User rejected")) {
    return "您取消了签名";
  }
  if (message.includes("already exists")) {
    return "该钱包地址已有关联的 DID";
  }
  return message || "创建失败，请重试";
}
