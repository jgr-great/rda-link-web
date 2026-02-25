import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams, useLocation, Link } from "react-router-dom";
import type {
  AssetRegistration,
  AssetType,
  CreateAssetRegistrationPayload,
} from "@/types/asset";
import { ASSET_TYPE_CONFIG, ASSET_REGISTRATION_STATUS_CONFIG } from "@/types/asset";
import { assetsApi } from "@/api/assets";
import { LoadingSpinner, ErrorAlert, Card, StepIndicator, ConfirmRow } from "@/components/ui";
import { PrerequisiteGuard } from "@/components/did/PrerequisiteGuard";

const STEPS = [
  { key: "info", label: "基本信息" },
  { key: "files", label: "文件上传" },
  { key: "confirm", label: "确认提交" },
];

const TYPE_OPTIONS = ["BOND", "EQUITY", "FUND", "REAL_ESTATE", "OTHER"] as AssetType[];

const FILE_CATEGORIES = [
  { value: "CONTRACT", label: "合同" },
  { value: "PROOF", label: "证明" },
  { value: "REPORT", label: "报告" },
  { value: "OTHER", label: "其他" },
];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ACCEPT_FILES = ".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.gif,.webp";

function UploadIcon() {
  return (
    <svg
      className="w-12 h-12 mx-auto text-slate-400 mb-2"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
      />
    </svg>
  );
}

export function AssetRegisterPage() {
  const { scopeId, id } = useParams<{ scopeId: string; id?: string }>();
  const navigate = useNavigate();
  const { state: locationState } = useLocation();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditMode = Boolean(id);

  const [registration, setRegistration] = useState<AssetRegistration | null>(null);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [step, setStep] = useState<"info" | "files" | "confirm">("info");

  const [name, setName] = useState("");
  const [assetType, setAssetType] = useState<AssetType>("BOND");
  const [description, setDescription] = useState("");
  const [summary, setSummary] = useState("");
  const [estimatedValue, setEstimatedValue] = useState("");
  const [currency, setCurrency] = useState("CNY");
  const [uploadCategory, setUploadCategory] = useState("CONTRACT");

  const loadData = useCallback(async () => {
    if (!id || !scopeId) return;
    const passed = locationState?.registration as AssetRegistration | undefined;
    if (passed && passed.id === id) {
      setRegistration(passed);
      setName(passed.name);
      setAssetType(passed.type);
      setDescription(passed.description || "");
      setSummary(passed.summary || "");
      setEstimatedValue(passed.estimatedValue || "");
      setCurrency(passed.currency || "CNY");
      setStep("files");
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      setError(null);
      const res = await assetsApi.getRegistration(id);
      setRegistration(res);
      setName(res.name);
      setAssetType(res.type);
      setDescription(res.description || "");
      setSummary(res.summary || "");
      setEstimatedValue(res.estimatedValue || "");
      setCurrency(res.currency || "CNY");

      if (res.status !== "DRAFT") {
        setStep("confirm");
      } else if (res.files.length > 0) {
        setStep("files");
      } else {
        setStep("info");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [id, scopeId, locationState?.registration]);

  useEffect(() => {
    if (isEditMode) {
      loadData();
    }
  }, [isEditMode, loadData]);

  const handleSave = async () => {
    if (!name.trim()) {
      setError("请填写资产名称");
      return;
    }
    if (!scopeId) return;

    try {
      setSaving(true);
      setError(null);

      if (isEditMode && registration) {
        const updated = await assetsApi.updateRegistration(registration.id, {
          name: name.trim(),
          type: assetType,
          description: description.trim() || undefined,
          summary: summary.trim() || undefined,
          estimatedValue: estimatedValue.trim() || undefined,
          currency: currency || undefined,
        });
        setRegistration(updated);
      } else {
        const payload: CreateAssetRegistrationPayload = {
          projectId: scopeId,
          name: name.trim(),
          type: assetType,
          description: description.trim() || undefined,
          summary: summary.trim() || undefined,
          estimatedValue: estimatedValue.trim() || undefined,
          currency: currency || undefined,
        };
        const created = await assetsApi.createRegistration(payload);
        navigate(`/scopes/${scopeId}/assets/register/${created.id}`, {
          replace: true,
          state: { registration: created },
        });
      }
      setStep("files");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !registration) return;
    if (file.size > MAX_FILE_SIZE) {
      setError("单文件最大 50MB");
      return;
    }
    try {
      setUploading(true);
      setError(null);
      const uploaded = await assetsApi.uploadFile(registration.id, file, uploadCategory);
      setRegistration({
        ...registration,
        files: [...registration.files, uploaded],
        filesCount: registration.filesCount + 1,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file || !registration || uploading) return;
    if (file.size > MAX_FILE_SIZE) {
      setError("单文件最大 50MB");
      return;
    }
    try {
      setUploading(true);
      setError(null);
      const uploaded = await assetsApi.uploadFile(registration.id, file, uploadCategory);
      setRegistration({
        ...registration,
        files: [...registration.files, uploaded],
        filesCount: registration.filesCount + 1,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "上传失败");
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!registration) return;
    try {
      setError(null);
      await assetsApi.deleteFile(registration.id, fileId);
      setRegistration({
        ...registration,
        files: registration.files.filter((f) => f.id !== fileId),
        filesCount: registration.filesCount - 1,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "删除失败");
    }
  };

  const handleSubmit = async () => {
    if (!registration || !scopeId) return;
    if (registration.files.length === 0) {
      setError("请至少上传一个文件");
      return;
    }
    try {
      setSaving(true);
      setError(null);
      await assetsApi.submitRegistration(registration.id);
      navigate(`/scopes/${scopeId}`, { state: { message: "资产登记申请已提交，请等待专家审核" } });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "提交失败");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = async () => {
    if (!registration || !scopeId) return;
    if (!confirm("确定要取消此登记申请吗？")) return;
    try {
      setSaving(true);
      await assetsApi.cancelRegistration(registration.id);
      navigate(`/scopes/${scopeId}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "取消失败");
    } finally {
      setSaving(false);
    }
  };

  const isReadonly = registration && registration.status !== "DRAFT";
  const filesEditable = !registration || ASSET_REGISTRATION_STATUS_CONFIG[registration.status].filesEditable;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  if (!scopeId) {
    return (
      <div className="p-6">
        <ErrorAlert message="缺少项目 ID" />
      </div>
    );
  }

  if (isReadonly && registration) {
    return (
      <PrerequisiteGuard requireDID={true}>
        <div className="p-6 max-w-4xl">
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
            <Link to="/scopes" className="hover:text-blue-600">
              组织管理
            </Link>
            <span>/</span>
            <Link to={`/scopes/${scopeId}`} className="hover:text-blue-600">
              项目
            </Link>
            <span>/</span>
            <span className="text-slate-900">资产登记</span>
          </div>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">资产登记详情</h1>
              <span
                className={`inline-block mt-1 px-2 py-0.5 rounded text-xs ${ASSET_REGISTRATION_STATUS_CONFIG[registration.status].bgColor} ${ASSET_REGISTRATION_STATUS_CONFIG[registration.status].color}`}
              >
                {ASSET_REGISTRATION_STATUS_CONFIG[registration.status].label}
              </span>
            </div>
            <Link
              to={`/scopes/${scopeId}`}
              className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              返回
            </Link>
          </div>

          <Card title="基本信息" className="mb-6">
            <div className="space-y-2">
              <ConfirmRow label="所属项目" value={scopeId} />
              <ConfirmRow label="资产名称" value={registration.name} />
              <ConfirmRow label="资产类型" value={ASSET_TYPE_CONFIG[registration.type].label} />
              <ConfirmRow
                label="预估价值"
                value={
                  [registration.estimatedValue, registration.currency].filter(Boolean).join(" ") || "-"
                }
              />
              {registration.summary && (
                <ConfirmRow label="简介" value={registration.summary} truncate={false} />
              )}
              {registration.description && (
                <ConfirmRow label="详细描述" value={registration.description} truncate={false} />
              )}
            </div>
          </Card>

          <Card title="资产证明文件" className="mb-6">
            {registration.files.length === 0 ? (
              <p className="text-sm text-slate-500">暂未上传文件</p>
            ) : (
              <div className="space-y-2">
                {registration.files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0"
                  >
                    <span className="text-lg">📄</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-900 truncate">{file.name}</div>
                      <div className="text-xs text-slate-500">
                        {FILE_CATEGORIES.find((c) => c.value === file.category)?.label || "-"} ·{" "}
                        {formatBytes(file.size)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {registration.timeline && registration.timeline.length > 0 && (
            <Card title="操作记录" className="mb-6">
              <div className="space-y-3">
                {registration.timeline.map((event, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-900">{event.event}</div>
                      <div className="text-xs text-slate-500">
                        {new Date(event.timestamp).toLocaleString("zh-CN")}
                        {event.actor && ` · ${event.actor}`}
                      </div>
                      {event.details && (
                        <div className="text-xs text-slate-600 mt-0.5">{event.details}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </PrerequisiteGuard>
    );
  }

  return (
    <PrerequisiteGuard requireDID={true}>
      <div className="p-6 max-w-4xl">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
          <Link to="/scopes" className="hover:text-blue-600">
            组织管理
          </Link>
          <span>/</span>
          <Link to={`/scopes/${scopeId}`} className="hover:text-blue-600">
            项目
          </Link>
          <span>/</span>
          <span className="text-slate-900">资产登记</span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900 mb-6">
          {isEditMode ? "编辑资产登记" : "资产登记申请"}
        </h1>

        <StepIndicator steps={STEPS} currentStep={step} className="mb-8" />

        {error && <ErrorAlert message={error} className="mb-4" />}

        {step === "info" && (
          <Card title="基本信息" className="mb-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">所属项目</label>
                <div className="bg-slate-50 px-3 py-2 rounded-lg text-sm text-slate-600">
                  {scopeId}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  资产名称 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：RWA 债券 2024-001"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  资产类型 <span className="text-red-500">*</span>
                </label>
                <select
                  value={assetType}
                  onChange={(e) => setAssetType(e.target.value as AssetType)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {ASSET_TYPE_CONFIG[t].label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">简介</label>
                <input
                  type="text"
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="一句话描述"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">详细描述</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="详细描述资产信息..."
                  rows={4}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">预估价值</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={estimatedValue}
                    onChange={(e) => setEstimatedValue(e.target.value)}
                    placeholder="例如：10000000"
                    className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-24 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="CNY">CNY</option>
                    <option value="USD">USD</option>
                    <option value="HKD">HKD</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={handleSave}
                disabled={saving || !name.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? "保存中..." : "保存并继续 →"}
              </button>
            </div>
          </Card>
        )}

        {step === "files" && registration && (
          <Card title="上传资产证明文件" className="mb-6">
            {filesEditable && (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${
                  dragging ? "border-blue-400 bg-blue-50" : "border-slate-300 hover:border-blue-400"
                } ${uploading ? "pointer-events-none opacity-70" : ""}`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPT_FILES}
                  className="hidden"
                  onChange={handleFileSelect}
                />
                <UploadIcon />
                <p className="text-sm text-slate-600 mb-1">拖拽文件到此处，或点击上传</p>
                <p className="text-xs text-slate-500 mb-4">支持 PDF, Word, Excel, 图片，单文件最大 50MB</p>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  className="px-3 py-1.5 border border-slate-200 rounded-lg text-sm bg-white"
                >
                  {FILE_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="mt-4 space-y-2">
              {registration.files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0"
                >
                  <span className="text-lg">📄</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slate-900 truncate">{file.name}</div>
                    <div className="text-xs text-slate-500">
                      {FILE_CATEGORIES.find((c) => c.value === file.category)?.label || "-"} ·{" "}
                      {formatBytes(file.size)}
                    </div>
                  </div>
                  {filesEditable && (
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(file.id)}
                      className="text-sm text-red-600 hover:text-red-700"
                    >
                      删除
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-between">
              <button
                type="button"
                onClick={() => setStep("info")}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                ← 上一步
              </button>
              <button
                type="button"
                onClick={() => setStep("confirm")}
                disabled={registration.files.length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                下一步 →
              </button>
            </div>
          </Card>
        )}

        {step === "confirm" && registration && (
          <Card title="确认提交" className="mb-6">
            <div className="space-y-2 mb-4">
              <ConfirmRow label="所属项目" value={scopeId} />
              <ConfirmRow label="资产名称" value={registration.name} />
              <ConfirmRow label="资产类型" value={ASSET_TYPE_CONFIG[registration.type].label} />
              <ConfirmRow
                label="预估价值"
                value={
                  [registration.estimatedValue, registration.currency].filter(Boolean).join(" ") || "-"
                }
              />
              <ConfirmRow label="文件数量" value={String(registration.files.length)} />
            </div>
            <div className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg mb-6">
              ⚠️ 提交后将进入专家审核流程，审核期间仍可修改文件。
            </div>
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setStep("files")}
                className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                ← 上一步
              </button>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={handleCancel}
                  disabled={saving}
                  className="px-4 py-2 text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  取消申请
                </button>
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={saving || registration.files.length === 0}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? "提交中..." : "提交申请"}
                </button>
              </div>
            </div>
          </Card>
        )}
      </div>
    </PrerequisiteGuard>
  );
}
