/**
 * DID 详情页面 - 通用只读查看器
 *
 * 用于从 DID 列表或 Resolve 页面查看任意 DID 的完整文档信息。
 * 纯展示，不包含编辑/停用等操作。
 */

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { didApi } from "@/api";
import { parseSigningError } from "@/lib/errors";
import { formatDate } from "@/lib/format";
import {
  DIDNotFound,
  VerificationMethodList,
  ServiceEndpointList,
  NATPInfo,
  CapabilityRow,
} from "@/components/did";
import {
  Card,
  InfoGrid,
  InfoItem,
  ErrorAlert,
  DIDStatusBadge,
} from "@/components/ui";
import type { DIDDocument, DIDResolutionResult } from "@/types";

export function DIDDetailPage() {
  const { did } = useParams<{ did: string }>();
  const decodedDID = decodeURIComponent(did || "");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [resolution, setResolution] = useState<DIDResolutionResult | null>(
    null,
  );

  useEffect(() => {
    async function loadDID() {
      try {
        const result = await didApi.resolve(decodedDID);
        setResolution(result);
      } catch (err) {
        setError(parseSigningError(err));
      } finally {
        setLoading(false);
      }
    }

    if (decodedDID) {
      loadDID();
    }
  }, [decodedDID]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-slate-500">加载中...</div>
      </div>
    );
  }

  if (!resolution?.didDocument) {
    return <DIDNotFound />;
  }

  const doc = resolution.didDocument;
  const meta = resolution.didDocumentMetadata;
  const isDeactivated = meta?.deactivated ?? false;
  const status = isDeactivated ? "deactivated" : "active";

  const parseDIDParts = (didStr: string) => {
    const parts = didStr.split(":");
    return {
      namespace: parts[2] || "-",
      identifier: parts.slice(3).join(":") || "-",
    };
  };

  const { namespace, identifier } = parseDIDParts(decodedDID);

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-slate-900">DID 详情</h1>
            <DIDStatusBadge status={status} />
          </div>
          <div className="font-mono text-slate-500 break-all">{decodedDID}</div>
        </div>
        <Link
          to="/did"
          className="px-4 py-2 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition-colors"
        >
          返回列表
        </Link>
      </div>

      {error && <ErrorAlert message={error} className="mb-4" />}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 主内容区 */}
        <div className="lg:col-span-2 space-y-6">
          <BasicInfoCard
            namespace={namespace}
            identifier={identifier}
            meta={meta}
          />

          {doc.verificationMethod && doc.verificationMethod.length > 0 && (
            <Card title="验证方法">
              <VerificationMethodList
                methods={doc.verificationMethod}
                document={doc}
              />
            </Card>
          )}

          {doc.service && doc.service.length > 0 && (
            <Card title="服务端点">
              <ServiceEndpointList services={doc.service} />
            </Card>
          )}

          <RawDocumentCard document={doc} />
        </div>

        {/* 侧边栏 */}
        <div className="space-y-6">
          {doc && (
            <Card title="NATP 信息">
              <NATPInfo document={doc} />
            </Card>
          )}

          <Card title="能力列表">
            <CapabilitiesList
              capabilities={doc.natp?.capabilities}
            />
          </Card>

          {doc.controller && doc.controller.length > 0 && (
            <Card title="控制者">
              <ControllerList controllers={doc.controller} />
            </Card>
          )}

          {meta?.versionId && (
            <Card title="版本信息">
              <div className="space-y-2">
                <div>
                  <div className="text-sm text-slate-500">版本 ID</div>
                  <div className="font-medium text-slate-900 text-sm">
                    {meta.versionId}
                  </div>
                </div>
                {meta.created && (
                  <div>
                    <div className="text-sm text-slate-500">创建时间</div>
                    <div className="text-sm text-slate-900">
                      {formatDate(meta.created)}
                    </div>
                  </div>
                )}
                {meta.updated && (
                  <div>
                    <div className="text-sm text-slate-500">最后更新</div>
                    <div className="text-sm text-slate-900">
                      {formatDate(meta.updated)}
                    </div>
                  </div>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function BasicInfoCard({
  namespace,
  identifier,
  meta,
}: {
  namespace: string;
  identifier: string;
  meta?: DIDResolutionResult["didDocumentMetadata"];
}) {
  return (
    <Card title="基本信息">
      <InfoGrid>
        <InfoItem label="命名空间" value={namespace} />
        <InfoItem label="标识符" value={identifier} />
        {meta?.created && (
          <InfoItem label="创建时间" value={formatDate(meta.created)} />
        )}
        {meta?.updated && (
          <InfoItem label="更新时间" value={formatDate(meta.updated)} />
        )}
      </InfoGrid>
    </Card>
  );
}

function RawDocumentCard({ document }: { document: DIDDocument }) {
  const [expanded, setExpanded] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(document, null, 2));
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 text-left"
      >
        <span className="font-semibold text-slate-900">原始文档</span>
        <span className="text-slate-400">{expanded ? "▼" : "▶"}</span>
      </button>
      {expanded && (
        <div className="px-4 pb-4">
          <div className="flex justify-end mb-2">
            <button
              onClick={handleCopy}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              复制
            </button>
          </div>
          <pre className="p-4 bg-slate-50 rounded-lg text-xs overflow-auto max-h-96">
            {JSON.stringify(document, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

function CapabilitiesList({ capabilities }: { capabilities?: string[] }) {
  if (!capabilities || capabilities.length === 0) {
    return <div className="text-slate-500 text-sm">无</div>;
  }

  return (
    <div className="space-y-2">
      {capabilities.map((cap) => (
        <CapabilityRow key={cap} capability={cap as any} unlocked />
      ))}
    </div>
  );
}

function ControllerList({ controllers }: { controllers: string[] }) {
  return (
    <div className="space-y-2">
      {controllers.map((ctrl) => (
        <div key={ctrl} className="font-mono text-sm text-slate-600 break-all">
          {ctrl}
        </div>
      ))}
    </div>
  );
}
