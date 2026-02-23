import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import type {
  AssetRegistration,
  AssetType,
  AssetRegistrationFile,
  CreateAssetRegistrationPayload,
} from "@/types/asset";
import {
  ASSET_TYPE_CONFIG,
  ASSET_REGISTRATION_STATUS_CONFIG,
} from "@/types/asset";
import { assetsApi } from "@/api/assets";
import { LoadingSpinner, ErrorAlert, Card } from "@/components/ui";
import { PrerequisiteGuard } from "@/components/did/PrerequisiteGuard";

const TYPE_OPTIONS: AssetType[] = ["BOND", "EQUITY", "FUND", "REAL_ESTATE", "OTHER"];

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

export function AssetRegisterPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isEditMode = Boolean(id);

  const [registration, setRegistration] = useState<AssetRegistration | null>(null);
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 表单状态
  const [name, setName] = useState("");
  const [assetType, setAssetType] = useState<AssetType>("BOND");
  const [description, setDescription] = useState("");
  const [summary, setSummary] = useState("");
  const [estimatedValue, setEstimatedValue] = useState("");
  const [currency, setCurrency] = useState("CNY");
  const [uploadCategory, setUploadCategory] = useState("CONTRACT");

  const loadData = useCallback(async () => {
    if (!id) return;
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
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [id]);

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

    try {
      setSaving(true);
      setError(null);

      if (isEditMode && registration) {
        // 更新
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
        // 创建
        const payload: CreateAssetRegistrationPayload = {
          name: name.trim(),
          type: assetType,
          description: description.trim() || undefined,
          summary: summary.trim() || undefined,
          estimatedValue: estimatedValue.trim() || undefined,
          currency: currency || undefined,
        };
        const created = await assetsApi.createRegistration(payload);
        // 跳转到编辑页面
        navigate(`/assets/register/${created.id}`, { replace: true });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "保存失败");
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async () => {
    if (!registration) return;
    if (registration.files.length === 0) {
      setError("请至少上传一个文件");
      return;
    }

    try {
      setSaving(true);
      setError(null);
      const updated = await assetsApi.submitRegistration(registration.id);
      setRegistration(updated);
      navigate("/endorsements", { state: { message: "资产登记申请已提交，请等待专家审核" } });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "提交失败");
    } finally {
      setSaving(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!registration || !e.target.files?.length) return;

    const file = e.target.files[0];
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
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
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

  const handleCancel = async () => {
    if (!registration) return;
    if (!confirm("确定要取消此登记申请吗？")) return;

    try {
      setSaving(true);
      await assetsApi.cancelRegistration(registration.id);
      navigate("/assets");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "取消失败");
    } finally {
      setSaving(false);
    }
  };

  const filesEditable = !registration || ASSET_REGISTRATION_STATUS_CONFIG[registration.status].filesEditable;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <PrerequisiteGuard requireDID={true}>
      <div className="p-6 max-w-4xl">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
          <Link to="/assets" className="hover:text-blue-600">
            资产
          </Link>
          <span>/</span>
          <span className="text-slate-900">
            {isEditMode ? "编辑资产登记" : "资产登记申请"}
          </span>
        </div>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              {isEditMode ? "编辑资产登记" : "资产登记申请"}
            </h1>
            {registration && (
              <p className="text-sm text-slate-500 mt-1">
                状态：
                <span
                  className={`ml-1 px-2 py-0.5 rounded text-xs ${ASSET_REGISTRATION_STATUS_CONFIG[registration.status].bgColor} ${ASSET_REGISTRATION_STATUS_CONFIG[registration.status].color}`}
                >
                  {ASSET_REGISTRATION_STATUS_CONFIG[registration.status].label}
                </span>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => navigate("/assets")}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            返回
          </button>
        </div>

        {error && <ErrorAlert message={error} className="mb-4" />}

        {/* 基本信息 */}
        <Card title="基本信息" className="mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                资产名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例如：RWA 债券 2024-001"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={!filesEditable}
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
                disabled={!filesEditable}
              >
                {TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {ASSET_TYPE_CONFIG[t].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                预估价值
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={estimatedValue}
                  onChange={(e) => setEstimatedValue(e.target.value)}
                  placeholder="例如：10000000"
                  className="flex-1 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={!filesEditable}
                />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-24 px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  disabled={!filesEditable}
                >
                  <option value="CNY">CNY</option>
                  <option value="USD">USD</option>
                  <option value="HKD">HKD</option>
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                简介
              </label>
              <input
                type="text"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="一句话描述"
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled={!filesEditable}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                详细描述
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="详细描述资产信息..."
                rows={4}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                disabled={!filesEditable}
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !filesEditable}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "保存中..." : isEditMode ? "保存修改" : "创建草稿"}
            </button>
          </div>
        </Card>

        {/* 文件上传 - 仅在编辑模式显示 */}
        {isEditMode && registration && (
          <Card title="资产证明文件" className="mb-6">
            {filesEditable ? (
              <div className="mb-4">
                <div className="flex items-center gap-3">
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value)}
                    className="px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {FILE_CATEGORIES.map((c) => (
                      <option key={c.value} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileSelect}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {uploading ? "上传中..." : "选择文件"}
                  </button>
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  支持 PDF、Word、Excel、图片格式，单文件最大 50MB
                </p>
              </div>
            ) : (
              <p className="text-sm text-yellow-600 mb-4">
                当前状态下文件列表已锁定，无法修改
              </p>
            )}

            {registration.files.length === 0 ? (
              <div className="text-center py-8 text-slate-500">
                暂未上传文件
              </div>
            ) : (
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-4 py-2 font-medium text-slate-600">
                        文件名
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-slate-600">
                        分类
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-slate-600">
                        大小
                      </th>
                      <th className="text-left px-4 py-2 font-medium text-slate-600">
                        上传时间
                      </th>
                      {filesEditable && (
                        <th className="text-left px-4 py-2 font-medium text-slate-600">
                          操作
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {registration.files.map((file: AssetRegistrationFile) => (
                      <tr key={file.id}>
                        <td className="px-4 py-2 text-slate-900">
                          {file.name}
                        </td>
                        <td className="px-4 py-2 text-slate-600">
                          {FILE_CATEGORIES.find((c) => c.value === file.category)?.label || "-"}
                        </td>
                        <td className="px-4 py-2 text-slate-600">
                          {formatBytes(file.size)}
                        </td>
                        <td className="px-4 py-2 text-slate-500">
                          {new Date(file.uploadedAt).toLocaleString("zh-CN")}
                        </td>
                        {filesEditable && (
                          <td className="px-4 py-2">
                            <button
                              type="button"
                              onClick={() => handleDeleteFile(file.id)}
                              className="text-red-600 hover:text-red-700 text-sm"
                            >
                              删除
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        )}

        {/* 时间线 */}
        {registration?.timeline && registration.timeline.length > 0 && (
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
                      <div className="text-xs text-slate-600 mt-0.5">
                        {event.details}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* 操作按钮 */}
        {isEditMode && registration && filesEditable && (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={handleCancel}
              disabled={saving}
              className="px-4 py-2 text-red-600 hover:text-red-700 text-sm"
            >
              取消申请
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || registration.files.length === 0}
              className="px-6 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? "提交中..." : "提交申请，进入专家审核"}
            </button>
          </div>
        )}
      </div>
    </PrerequisiteGuard>
  );
}
