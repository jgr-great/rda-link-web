/**
 * NATP Info Display Component
 */

import type { DIDDocument } from "@/types";

interface NATPInfoProps {
  document: DIDDocument;
}

export function NATPInfo({ document }: NATPInfoProps) {
  const natp = document.natp;

  if (!natp) {
    return <div className="text-sm text-slate-500">无 NATP 扩展信息</div>;
  }

  return (
    <div className="space-y-3">
      <InfoRow label="角色" value={natp.role} />

      {natp.kybStatus && <InfoRow label="KYB 状态" value={natp.kybStatus} />}

      {natp.registeredAt && (
        <InfoRow
          label="注册时间"
          value={new Date(natp.registeredAt).toLocaleString("zh-CN")}
        />
      )}

      {natp.jurisdictions && natp.jurisdictions.length > 0 && (
        <InfoRow label="管辖区域" value={natp.jurisdictions.join(", ")} />
      )}

      {natp.accounts && natp.accounts.length > 0 && (
        <InfoRow label="关联账户" value={natp.accounts.length.toString()} />
      )}
    </div>
  );
}

function InfoRow({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div>
      <div className="text-sm text-slate-500">{label}</div>
      <div
        className={`font-medium text-slate-900 ${mono ? "font-mono text-sm break-all" : ""}`}
      >
        {value}
      </div>
    </div>
  );
}
