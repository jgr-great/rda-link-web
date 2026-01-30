import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { GovernanceVote } from "@/types/node";
import { federationApi } from "@/api/federation";
import { ErrorAlert, Card, CardSkeleton, SuccessAlert } from "@/components/ui";
import { VoteProgress, CastVoteModal } from "@/components/federation";
import { VOTE_TYPE_CONFIG, VOTE_STATUS_CONFIG } from "@/constants/nodes";
import { useAuthStore } from "@/stores/auth";

export function VoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentRole } = useAuthStore();
  const isAdmin = currentRole === "admin";

  // State
  const [vote, setVote] = useState<GovernanceVote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal state
  const [voteModalType, setVoteModalType] = useState<
    "approve" | "reject" | null
  >(null);
  const [voteSuccess, setVoteSuccess] = useState<string | null>(null);

  // Load data
  const loadData = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);

      const res = await federationApi.getVote(id);
      setVote(res);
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
  const handleVote = async (approve: boolean, comment: string) => {
    if (!vote) return;

    const result = await federationApi.castVote(vote.id, {
      approve,
      comment,
      signature: "mock-signature",
    });

    setVoteSuccess(
      result.thresholdReached
        ? approve
          ? "投票已通过，提案已生效"
          : "投票已被否决"
        : "投票成功"
    );
    setVoteModalType(null);
    await loadData();
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <span>联盟管理</span>
          <span>/</span>
          <span>治理投票</span>
          <span>/</span>
          <span>投票详情</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="space-y-6">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error || !vote) {
    return (
      <div className="p-6">
        <ErrorAlert message={error || "投票不存在"} onRetry={loadData} />
      </div>
    );
  }

  const typeConfig = VOTE_TYPE_CONFIG[vote.type];
  const statusConfig = VOTE_STATUS_CONFIG[vote.status];
  const isActive = vote.status === "VOTING";
  const hasVoted = vote.votes.some((v) => v.voter === "did:natp:main:current");
  const canVote = isAdmin && isActive && !hasVoted;

  return (
    <div className="p-6">
      {/* Success feedback */}
      {voteSuccess && (
        <SuccessAlert
          message={voteSuccess}
          className="mb-6"
          onDismiss={() => setVoteSuccess(null)}
        />
      )}

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <button
          onClick={() => navigate("/federation")}
          className="hover:text-blue-600"
        >
          联盟管理
        </button>
        <span>/</span>
        <button
          onClick={() => navigate("/federation/votes")}
          className="hover:text-blue-600"
        >
          治理投票
        </button>
        <span>/</span>
        <span className="text-slate-900">投票详情</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-3xl">{typeConfig.icon}</span>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {vote.title}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <span
                  className={`px-2 py-0.5 text-xs font-medium rounded-full ${statusConfig.bgColor} ${statusConfig.color}`}
                >
                  {statusConfig.label}
                </span>
                <span className="text-sm text-slate-500">
                  类型: {typeConfig.label}
                </span>
              </div>
            </div>
          </div>
        </div>

        {canVote && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setVoteModalType("approve")}
              className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-medium hover:bg-green-700"
            >
              投赞成票
            </button>
            <button
              onClick={() => setVoteModalType("reject")}
              className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700"
            >
              投反对票
            </button>
          </div>
        )}

        {hasVoted && (
          <span className="text-sm text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
            ✓ 您已投票
          </span>
        )}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <Card title="提案内容">
            <p className="text-slate-700 whitespace-pre-wrap">
              {vote.description}
            </p>
          </Card>

          {/* Metadata */}
          <Card title="提案信息">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <InfoRow label="提案编号" value={vote.id} />
              <InfoRow label="提案类型" value={typeConfig.label} />
              <InfoRow label="发起人" value={vote.proposerName} />
              <InfoRow
                label="发起时间"
                value={new Date(vote.createdAt).toLocaleString("zh-CN")}
              />
              <InfoRow
                label="截止时间"
                value={new Date(vote.expiresAt).toLocaleString("zh-CN")}
              />
              <InfoRow
                label="通过阈值"
                value={`${vote.requiredApprovals}/${vote.requiredApprovals + 1} (67%)`}
              />
              {vote.relatedApplicationId && (
                <div className="col-span-2">
                  <dt className="text-slate-500 mb-0.5">关联申请</dt>
                  <dd>
                    <button
                      onClick={() =>
                        navigate(
                          `/nodes/applications/${vote.relatedApplicationId}`,
                        )
                      }
                      className="text-blue-600 hover:text-blue-700"
                    >
                      {vote.relatedApplicationId} →
                    </button>
                  </dd>
                </div>
              )}
            </dl>
          </Card>

          {/* Vote Records */}
          <Card title="投票记录">
            {vote.votes.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-4">
                暂无投票
              </p>
            ) : (
              <div className="space-y-4">
                {vote.votes.map((record, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-3 pb-4 border-b border-slate-100 last:border-0 last:pb-0"
                  >
                    <span className="text-lg flex-shrink-0">
                      {record.approve ? "✅" : "❌"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-sm text-slate-900">
                          {record.voterName}
                        </span>
                        <span className="text-xs text-slate-400">
                          {new Date(record.votedAt).toLocaleString("zh-CN")}
                        </span>
                      </div>
                      {record.comment && (
                        <p className="text-sm text-slate-500 mt-1">
                          "{record.comment}"
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Vote Progress */}
          <Card title="投票进度">
            <VoteProgress
              current={vote.currentApprovals}
              required={vote.requiredApprovals}
              total={vote.votes.length}
            />
          </Card>

          {/* Timeline */}
          {isActive && (
            <Card title="倒计时">
              <Countdown expiresAt={vote.expiresAt} />
            </Card>
          )}
        </div>
      </div>

      {/* Vote Modal */}
      {voteModalType && (
        <CastVoteModal
          isOpen={!!voteModalType}
          onClose={() => setVoteModalType(null)}
          onConfirm={handleVote}
          voteType={voteModalType}
          voteTitle={vote.title}
        />
      )}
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

function Countdown({ expiresAt }: { expiresAt: string }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const update = () => {
      const now = Date.now();
      const expires = new Date(expiresAt).getTime();
      const diff = expires - now;

      if (diff <= 0) {
        setTimeLeft("已截止");
        return;
      }

      const days = Math.floor(diff / (24 * 60 * 60 * 1000));
      const hours = Math.floor(
        (diff % (24 * 60 * 60 * 1000)) / (60 * 60 * 1000),
      );
      const minutes = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));

      if (days > 0) {
        setTimeLeft(`${days} 天 ${hours} 小时`);
      } else if (hours > 0) {
        setTimeLeft(`${hours} 小时 ${minutes} 分钟`);
      } else {
        setTimeLeft(`${minutes} 分钟`);
      }
    };

    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, [expiresAt]);

  return (
    <div className="text-center">
      <div className="text-3xl font-bold text-slate-900">{timeLeft}</div>
      <p className="text-sm text-slate-500 mt-1">
        截止时间: {new Date(expiresAt).toLocaleString("zh-CN")}
      </p>
    </div>
  );
}
