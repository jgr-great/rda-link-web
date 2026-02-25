import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import type { EndorsementRequest } from "@/types/endorsement";
import {
  ENDORSEMENT_REQUEST_STATUS_CONFIG,
  ENDORSEMENT_CATEGORY_CONFIG,
  ENDORSEMENT_LEVEL_CONFIG,
  ENDORSEMENT_CONCLUSION_CONFIG,
} from "@/types/endorsement";
import { endorsementsApi } from "@/api/endorsements";
import { LoadingSpinner, ErrorAlert, Card } from "@/components/ui";
import { PrerequisiteGuard } from "@/components/did/PrerequisiteGuard";

function InfoRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between gap-4 py-1.5">
      <dt className="text-slate-500 shrink-0">{label}</dt>
      <dd className="text-slate-900 text-right min-w-0">
        {children ?? (value ?? "-")}
      </dd>
    </div>
  );
}

export function EndorsementDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [request, setRequest] = useState<EndorsementRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const res = await endorsementsApi.getDetail(id);
      setRequest(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAccept = async () => {
    if (!request) return;
    try {
      setActionLoading(true);
      const updated = await endorsementsApi.accept(request.id);
      setRequest(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!request) return;
    const reason = prompt("请输入拒绝原因（可选）：");
    try {
      setActionLoading(true);
      const updated = await endorsementsApi.reject(request.id, reason || undefined);
      setRequest(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setActionLoading(false);
    }
  };

  const handleStartReview = async () => {
    if (!request) return;
    try {
      setActionLoading(true);
      const updated = await endorsementsApi.startReview(request.id);
      setRequest(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setActionLoading(false);
    }
  };

  const handleRequestInfo = async () => {
    if (!request) return;
    const message = prompt("请输入需要补充的材料说明：");
    if (!message) return;
    const items = prompt("请输入需要的材料列表（逗号分隔）：");
    if (!items) return;

    try {
      setActionLoading(true);
      const updated = await endorsementsApi.requestAdditionalInfo({
        requestId: request.id,
        message,
        requiredItems: items.split(",").map((s) => s.trim()).filter(Boolean),
      });
      setRequest(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSubmitEndorsement = async () => {
    if (!request) return;
    const conclusion = prompt("请输入结论（APPROVED/CONDITIONAL/QUALIFIED/REJECTED）：") as
      | "APPROVED"
      | "CONDITIONAL"
      | "QUALIFIED"
      | "REJECTED"
      | null;
    if (!conclusion) return;
    const summary = prompt("请输入审核摘要：");
    if (!summary) return;

    try {
      setActionLoading(true);
      const updated = await endorsementsApi.submit({
        requestId: request.id,
        conclusion,
        summary,
      });
      setRequest(updated);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!request) return;
    if (!confirm("确定要取消此背书申请吗？")) return;

    try {
      setActionLoading(true);
      await endorsementsApi.cancel(request.id);
      navigate("/endorsements");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "操作失败");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="p-6">
        <ErrorAlert message={error || "背书申请不存在"} onRetry={loadData} />
        <button
          type="button"
          onClick={() => navigate("/endorsements")}
          className="mt-4 text-sm text-blue-600 hover:underline"
        >
          返回背书列表
        </button>
      </div>
    );
  }

  const statusConfig = ENDORSEMENT_REQUEST_STATUS_CONFIG[request.status];
  const categoryConfig = ENDORSEMENT_CATEGORY_CONFIG[request.category];
  const levelConfig = ENDORSEMENT_LEVEL_CONFIG[request.level];

  // 根据状态显示不同的操作按钮
  const showAcceptReject = request.status === "PENDING";
  const showStartReview = request.status === "ACCEPTED";
  const showReviewActions = request.status === "IN_REVIEW";
  const showCancel = ["PENDING", "ACCEPTED", "IN_REVIEW", "ADDITIONAL_INFO"].includes(
    request.status
  );

  return (
    <PrerequisiteGuard requireDID={true}>
      <div className="p-6 max-w-4xl">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
          <Link to="/endorsements" className="hover:text-blue-600">
            背书管理
          </Link>
          <span>/</span>
          <span className="text-slate-900">申请详情</span>
        </div>

        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{request.assetName}</h1>
            <div className="flex items-center gap-3 mt-2">
              <span
                className={`text-xs px-2 py-0.5 rounded ${statusConfig.bgColor} ${statusConfig.color}`}
              >
                {statusConfig.label}
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                {categoryConfig.label}
              </span>
              <span className="text-xs text-slate-500">{levelConfig.label}审核</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/endorsements")}
            className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            返回
          </button>
        </div>

        {error && <ErrorAlert message={error} className="mb-4" />}

        {/* 基本信息 */}
        <Card title="基本信息" className="mb-6">
          <dl className="text-sm divide-y divide-slate-100">
            <InfoRow label="关联资产">{request.assetName}</InfoRow>
            <InfoRow label="申请方">{request.applicantName || request.applicantDid}</InfoRow>
            <InfoRow label="背书类型">{categoryConfig.label}</InfoRow>
            <InfoRow label="审核级别">{levelConfig.label}</InfoRow>
            <InfoRow label="创建时间">
              {new Date(request.createdAt).toLocaleString("zh-CN")}
            </InfoRow>
            {request.expectedBy && (
              <InfoRow label="期望完成时间">
                {new Date(request.expectedBy).toLocaleString("zh-CN")}
              </InfoRow>
            )}
            {request.scope && request.scope.length > 0 && (
              <InfoRow label="审核范围">{request.scope.join("、")}</InfoRow>
            )}
          </dl>
        </Card>

        {/* 专家信息 */}
        {request.expert && (
          <Card title="专家信息" className="mb-6">
            <dl className="text-sm divide-y divide-slate-100">
              <InfoRow label="专家名称">{request.expert.name}</InfoRow>
              <InfoRow label="专家 DID">
                <span className="font-mono text-xs break-all">{request.expert.did}</span>
              </InfoRow>
              <InfoRow label="专业类型">{request.expert.type}</InfoRow>
              {request.expert.reputation !== undefined && (
                <InfoRow label="声誉评分">{request.expert.reputation}</InfoRow>
              )}
            </dl>
          </Card>
        )}

        {/* 补充材料请求 */}
        {request.additionalInfoRequest && (
          <Card title="补充材料请求" className="mb-6">
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <p className="text-sm text-orange-800 mb-2">
                {request.additionalInfoRequest.message}
              </p>
              <p className="text-xs text-orange-600">
                需要的材料：{request.additionalInfoRequest.requiredItems.join("、")}
              </p>
              <p className="text-xs text-slate-500 mt-2">
                请求时间：
                {new Date(request.additionalInfoRequest.requestedAt).toLocaleString("zh-CN")}
              </p>
            </div>
          </Card>
        )}

        {/* 审核结果 */}
        {request.result && (
          <Card title="审核结果" className="mb-6">
            <div className="mb-4">
              <span
                className={`text-sm px-3 py-1 rounded ${ENDORSEMENT_CONCLUSION_CONFIG[request.result.conclusion].bgColor} ${ENDORSEMENT_CONCLUSION_CONFIG[request.result.conclusion].color}`}
              >
                {ENDORSEMENT_CONCLUSION_CONFIG[request.result.conclusion].label}
              </span>
            </div>
            <p className="text-sm text-slate-700 mb-4">{request.result.summary}</p>

            {request.result.findings && request.result.findings.length > 0 && (
              <div className="mb-3">
                <h4 className="text-xs font-medium text-slate-500 mb-1">发现</h4>
                <ul className="text-sm text-slate-700 list-disc list-inside">
                  {request.result.findings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}

            {request.result.recommendations && request.result.recommendations.length > 0 && (
              <div className="mb-3">
                <h4 className="text-xs font-medium text-slate-500 mb-1">建议</h4>
                <ul className="text-sm text-slate-700 list-disc list-inside">
                  {request.result.recommendations.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
            )}

            {request.result.limitations && request.result.limitations.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-slate-500 mb-1">限制说明</h4>
                <ul className="text-sm text-slate-600 list-disc list-inside">
                  {request.result.limitations.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>
        )}

        {/* Manifest 关联 */}
        {request.manifestRoot && (
          <Card title="Manifest 关联" className="mb-6">
            <dl className="text-sm">
              <InfoRow label="Manifest Root">
                <span className="font-mono text-xs break-all">{request.manifestRoot}</span>
              </InfoRow>
            </dl>
            <p className="text-xs text-slate-500 mt-2">
              此背书 VC 已与上述 Manifest Root 绑定，确保背书针对锚定后的文件列表
            </p>
          </Card>
        )}

        {/* 时间线 */}
        {request.timeline && request.timeline.length > 0 && (
          <Card title="操作记录" className="mb-6">
            <div className="space-y-3">
              {request.timeline.map((event, idx) => (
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

        {/* 操作按钮 */}
        <div className="flex items-center justify-between">
          {showCancel ? (
            <button
              type="button"
              onClick={handleCancel}
              disabled={actionLoading}
              className="px-4 py-2 text-red-600 hover:text-red-700 text-sm"
            >
              取消申请
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3">
            {showAcceptReject && (
              <>
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={actionLoading}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  拒绝
                </button>
                <button
                  type="button"
                  onClick={handleAccept}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  接受
                </button>
              </>
            )}

            {showStartReview && (
              <button
                type="button"
                onClick={handleStartReview}
                disabled={actionLoading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
              >
                开始审核
              </button>
            )}

            {showReviewActions && (
              <>
                <button
                  type="button"
                  onClick={handleRequestInfo}
                  disabled={actionLoading}
                  className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  请求补充材料
                </button>
                <button
                  type="button"
                  onClick={handleSubmitEndorsement}
                  disabled={actionLoading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700 disabled:opacity-50"
                >
                  提交审核结果
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </PrerequisiteGuard>
  );
}
