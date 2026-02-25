import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { NodeApplication } from "@/types/node";
import { nodesApi } from "@/api/nodes";
import { LoadingSpinner, ErrorAlert, Card } from "@/components/ui";
import {
  NodeRoleBadge,
  VoteStatusCard,
  KYBDocumentList,
  ApplicantInfo,
  ApproveModal,
  RejectModal,
} from "@/components/nodes";
import { APPLICATION_STATUS_CONFIG, NODE_ROLE_CONFIG } from "@/constants/nodes";
import { useAuthStore } from "@/stores/auth";

export function ApplicationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentRole } = useAuthStore();
  const isAdmin = currentRole === "admin";

  // State
  const [application, setApplication] = useState<NodeApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [showApprove, setShowApprove] = useState(false);
  const [showReject, setShowReject] = useState(false);

  // Load data
  const loadData = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);

      const res = await nodesApi.getApplication(id);
      setApplication(res);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handlers
  const handleApprove = async (comment: string) => {
    if (!application) return;

    const result = await nodesApi.approveApplication(application.id, {
      comment,
      signature: "mock-signature",
    });

    setShowApprove(false);

    if (result.thresholdReached) {
      alert("申请已通过，节点即将入网");
    }

    await loadData();
  };

  const handleReject = async (reason: string) => {
    if (!application) return;

    await nodesApi.rejectApplication(application.id, {
      reason,
      signature: "mock-signature",
    });

    setShowReject(false);

    await loadData();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <LoadingSpinner />
      </div>
    );
  }

  if (error || !application) {
    return (
      <div className="p-6">
        <ErrorAlert message={error || "申请不存在"} onRetry={loadData} />
      </div>
    );
  }

  const statusConfig = APPLICATION_STATUS_CONFIG[application.status];
  const canVote =
    isAdmin &&
    (application.status === "PENDING" || application.status === "VOTING");

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <button
          onClick={() => navigate("/nodes")}
          className="hover:text-blue-600"
        >
          节点管理
        </button>
        <span>/</span>
        <button
          onClick={() => navigate("/nodes/applications")}
          className="hover:text-blue-600"
        >
          入网申请
        </button>
        <span>/</span>
        <span className="text-slate-900">
          {application.applicant.legalName}
        </span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">
              {application.applicant.legalName}
            </h1>
            <span
              className={`px-2.5 py-1 text-sm font-medium rounded-full ${statusConfig.bgColor} ${statusConfig.color}`}
            >
              {statusConfig.label}
            </span>
          </div>
          <p className="text-slate-500 text-sm mt-1">
            申请编号: {application.id} · 提交于{" "}
            {new Date(application.submittedAt).toLocaleString("zh-CN")}
          </p>
        </div>

        {canVote && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowApprove(true)}
              className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
            >
              投赞成票
            </button>
            <button
              onClick={() => setShowReject(true)}
              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
            >
              拒绝申请
            </button>
          </div>
        )}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Application Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Info */}
          <Card title="申请机构信息">
            <ApplicantInfo applicant={application.applicant} />
          </Card>

          {/* Contact Info */}
          <Card title="联系人信息">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <InfoRow label="姓名" value={application.contact.name} />
              <InfoRow label="职位" value={application.contact.title} />
              <InfoRow label="邮箱" value={application.contact.email} />
              <InfoRow label="电话" value={application.contact.phone} />
            </dl>
          </Card>

          {/* Technical Info */}
          <Card title="技术信息">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <dt className="text-slate-500 mb-1">申请角色</dt>
                <dd>
                  <NodeRoleBadge
                    role={application.technical.expectedRole}
                    size="sm"
                  />
                </dd>
              </div>
              <InfoRow
                label="首选别名"
                value={application.technical.preferredAlias}
              />
              <InfoRow
                label="部署环境"
                value={application.technical.deploymentEnv}
              />
            </dl>
          </Card>

          {/* KYB Documents */}
          <KYBDocumentList documents={application.kybDocuments} />
        </div>

        {/* Right Column - Voting Status */}
        <div>
          <VoteStatusCard votes={application.votes} requiredApprovals={3} />

          <Card title="投票规则说明" className="mt-6">
            <ul className="text-sm text-slate-600 space-y-1">
              <li>· 最小投票数: 3 票</li>
              <li>· 通过阈值: 67% (全部赞成)</li>
              <li>· 投票时限: 7 天</li>
              <li>· 截止时间: —</li>
            </ul>
          </Card>

          {application.status === "REJECTED" && application.rejectionReason && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="font-medium text-red-800 mb-2">拒绝原因</h4>
              <p className="text-sm text-red-700">
                {application.rejectionReason}
              </p>
            </div>
          )}

          {application.decidedAt && (
            <div className="mt-6 text-sm text-slate-500 text-center">
              {application.status === "APPROVED" ? "通过" : "决定"}时间:{" "}
              {new Date(application.decidedAt).toLocaleString("zh-CN")}
            </div>
          )}
        </div>
      </div>

      <ApproveModal
        isOpen={showApprove}
        onClose={() => setShowApprove(false)}
        onConfirm={handleApprove}
        applicantName={application.applicant.legalName}
        applicantRole={NODE_ROLE_CONFIG[application.technical.expectedRole].label}
      />

      <RejectModal
        isOpen={showReject}
        onClose={() => setShowReject(false)}
        onConfirm={handleReject}
        applicantName={application.applicant.legalName}
        applicantRole={NODE_ROLE_CONFIG[application.technical.expectedRole].label}
      />
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
}

function InfoRow({ label, value }: InfoRowProps) {
  return (
    <div>
      <dt className="text-slate-500 mb-0.5">{label}</dt>
      <dd className="text-slate-900">{value}</dd>
    </div>
  );
}
