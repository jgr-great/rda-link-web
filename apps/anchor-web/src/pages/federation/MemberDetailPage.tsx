import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type {
  FederationMember,
  BlockRecord,
  GovernanceVote,
} from "@/types/node";
import { federationApi } from "@/api/federation";
import { ErrorAlert, Card, CardSkeleton } from "@/components/ui";
import { BlockHistory } from "@/components/federation";
import { truncateAddress } from "@/lib/format";

export function MemberDetailPage() {
  const { did } = useParams<{ did: string }>();
  const navigate = useNavigate();

  // State
  const [member, setMember] = useState<FederationMember | null>(null);
  const [blocks, setBlocks] = useState<BlockRecord[]>([]);
  const [voteHistory, setVoteHistory] = useState<GovernanceVote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load data
  const loadData = useCallback(async () => {
    if (!did) return;

    try {
      setLoading(true);
      setError(null);

      const [memberRes, blocksRes, votesRes] = await Promise.all([
        federationApi.getMember(did),
        federationApi.getMemberBlocks(did),
        federationApi.getMemberVoteHistory(did),
      ]);

      setMember(memberRes);
      setBlocks(blocksRes);
      setVoteHistory(votesRes);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "加载失败");
    } finally {
      setLoading(false);
    }
  }, [did]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
          <span>联盟管理</span>
          <span>/</span>
          <span>成员详情</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <CardSkeleton key={i} className="p-4" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <CardSkeleton />
            <CardSkeleton />
            <CardSkeleton />
          </div>
          <div className="space-y-4">
            <CardSkeleton />
          </div>
        </div>
      </div>
    );
  }

  if (error || !member) {
    return (
      <div className="p-6">
        <ErrorAlert message={error || "成员不存在"} onRetry={loadData} />
      </div>
    );
  }

  const isOnline = member.status === "ONLINE";
  const uptimeDays = Math.floor(member.uptime / (24 * 60 * 60));

  return (
    <div className="p-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <button
          onClick={() => navigate("/federation")}
          className="hover:text-blue-600"
        >
          联盟管理
        </button>
        <span>/</span>
        <span className="text-slate-900">{member.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{member.name}</h1>
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-500" : "bg-gray-400"}`}
              />
              <span
                className={`text-sm font-medium ${isOnline ? "text-green-600" : "text-gray-500"}`}
              >
                {isOnline ? "在线" : "离线"}
              </span>
            </div>
          </div>
          <p className="text-slate-500 font-mono text-sm mt-1">
            {member.address}
          </p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <StatCard
          label="区块高度"
          value={`#${member.currentBlock.toLocaleString()}`}
        />
        <StatCard
          label="累计出块"
          value={member.totalBlocks.toLocaleString()}
        />
        <StatCard label="投票权重" value={`${member.votingPower}%`} />
        <StatCard
          label="可用性"
          value={`${member.availability.toFixed(2)}%`}
          highlight={member.availability < 99}
        />
        <StatCard label="连续运行" value={`${uptimeDays} 天`} />
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card title="基本信息">
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <InfoRow label="DID" value={member.did} mono />
              <InfoRow
                label="地址"
                value={truncateAddress(member.address)}
                mono
              />
              <InfoRow label="位置" value={member.location} />
              <InfoRow label="运营方" value={member.operator} />
              <InfoRow label="API 端点" value={member.endpoint} />
              {member.publicKey && (
                <div className="col-span-2">
                  <dt className="text-slate-500 mb-0.5">公钥</dt>
                  <dd className="text-slate-900 font-mono text-xs break-all">
                    {typeof member.publicKey === "object"
                      ? JSON.stringify(member.publicKey)
                      : String(member.publicKey)}
                  </dd>
                </div>
              )}
              <InfoRow
                label="加入时间"
                value={new Date(member.joinedAt).toLocaleString("zh-CN")}
              />
            </dl>
          </Card>

          {/* Sync Status */}
          <Card title="同步状态">
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <div className="text-slate-500 mb-1">同步状态</div>
                <div
                  className={`font-medium ${
                    member.syncStatus === "SYNCED"
                      ? "text-green-600"
                      : member.syncStatus === "SYNCING"
                        ? "text-yellow-600"
                        : "text-red-600"
                  }`}
                >
                  {member.syncStatus === "SYNCED"
                    ? "已同步"
                    : member.syncStatus === "SYNCING"
                      ? "同步中"
                      : "落后"}
                </div>
              </div>
              <div>
                <div className="text-slate-500 mb-1">当前区块</div>
                <div className="font-mono font-medium text-slate-900">
                  #{member.currentBlock.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-slate-500 mb-1">最后出块</div>
                <div className="text-slate-900">
                  {member.lastBlockTime
                    ? new Date(member.lastBlockTime).toLocaleTimeString("zh-CN")
                    : "-"}
                </div>
              </div>
            </div>
          </Card>

          {/* Block History */}
          <BlockHistory blocks={blocks} />
        </div>

        {/* Right Column - Vote History */}
        <div className="space-y-4">
          <h3 className="font-medium text-slate-900">投票历史</h3>
          {voteHistory.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-6 text-center text-slate-500 text-sm">
              暂无投票记录
            </div>
          ) : (
            <div className="space-y-3">
              {voteHistory.slice(0, 5).map((vote) => {
                const memberVote = vote.votes.find(
                  (v) => v.voter === member.did,
                );
                return (
                  <div
                    key={vote.id}
                    onClick={() => navigate(`/federation/votes/${vote.id}`)}
                    className="bg-white border border-slate-200 rounded-lg p-4 cursor-pointer hover:border-blue-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-medium text-sm text-slate-900 line-clamp-2">
                        {vote.title}
                      </h4>
                      {memberVote && (
                        <span className="flex-shrink-0 ml-2 text-lg">
                          {memberVote.approve ? "✅" : "❌"}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500">
                      {memberVote?.votedAt &&
                        new Date(memberVote.votedAt).toLocaleDateString(
                          "zh-CN",
                        )}
                    </div>
                  </div>
                );
              })}
              {voteHistory.length > 5 && (
                <button
                  onClick={() => navigate("/federation/votes")}
                  className="w-full text-sm text-blue-600 hover:text-blue-700 py-2"
                >
                  查看更多...
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface StatCardProps {
  label: string;
  value: string;
  highlight?: boolean;
}

function StatCard({ label, value, highlight }: StatCardProps) {
  return (
    <div
      className={`bg-white border rounded-lg p-4 ${highlight ? "border-yellow-300" : "border-slate-200"}`}
    >
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div
        className={`text-xl font-semibold ${highlight ? "text-yellow-600" : "text-slate-900"}`}
      >
        {value}
      </div>
    </div>
  );
}

interface InfoRowProps {
  label: string;
  value: string;
  mono?: boolean;
}

function InfoRow({ label, value, mono }: InfoRowProps) {
  return (
    <div>
      <dt className="text-slate-500 mb-0.5">{label}</dt>
      <dd className={`text-slate-900 ${mono ? "font-mono text-xs" : ""}`}>
        {value}
      </dd>
    </div>
  );
}
