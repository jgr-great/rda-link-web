/**
 * NATP Info Display Component
 */

import type { DIDDocument, DIDListItem } from "@/types";

interface NATPInfoProps {
  didInfo: DIDListItem;
  document?: DIDDocument | null;
}

export function NATPInfo({ didInfo, document }: NATPInfoProps) {
  const natp = document?.natp;

  return (
    <div className="space-y-3">
      <InfoRow label="角色" value={didInfo.role} />

      {natp?.kybStatus && <InfoRow label="KYB 状态" value={natp.kybStatus} />}

      {natp?.kycStatus && (
        <InfoRow
          label="KYC 状态"
          value={`${natp.kycStatus}${natp.kycLevel ? ` (${natp.kycLevel})` : ""}`}
        />
      )}

      {natp?.walletAddress && (
        <InfoRow label="钱包地址" value={natp.walletAddress} mono />
      )}

      {natp?.jurisdictions && natp.jurisdictions.length > 0 && (
        <InfoRow label="管辖区域" value={natp.jurisdictions.join(", ")} />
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
