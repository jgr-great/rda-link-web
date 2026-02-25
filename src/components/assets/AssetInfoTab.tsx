import type { AssetDetail } from "@/types/asset";
import { ASSET_TYPE_CONFIG, ASSET_STATUS_CONFIG, COMPLIANCE_STATUS_CONFIG } from "@/types/asset";
import { Card, InfoGrid, InfoItem } from "@/components/ui";

const KYC_LEVEL_LABELS: Record<string, string> = {
  BASIC: "基础",
  STANDARD: "标准",
  ACCREDITED: "合格投资者",
};

interface AssetInfoTabProps {
  asset: AssetDetail;
}

export function AssetInfoTab({ asset }: AssetInfoTabProps) {
  return (
    <Card>
      <InfoGrid columns={2}>
        <InfoItem label="资产名称" value={asset.name} />
        <InfoItem label="资产类型" value={ASSET_TYPE_CONFIG[asset.type].label} />
        <InfoItem label="状态" value={ASSET_STATUS_CONFIG[asset.status].label} />
        <InfoItem
          label="合规状态"
          value={COMPLIANCE_STATUS_CONFIG[asset.complianceStatus].label}
        />
        {asset.accreditedOnly != null && (
          <InfoItem label="仅限合格投资者" value={asset.accreditedOnly ? "是" : "否"} />
        )}
        {asset.requiredKycLevel && (
          <InfoItem
            label="KYC要求"
            value={KYC_LEVEL_LABELS[asset.requiredKycLevel] ?? asset.requiredKycLevel}
          />
        )}
        <InfoItem
          label="创建时间"
          value={asset.createdAt ? new Date(asset.createdAt).toLocaleString("zh-CN") : "-"}
        />
        {asset.updatedAt && (
          <InfoItem label="更新时间" value={new Date(asset.updatedAt).toLocaleString("zh-CN")} />
        )}
      </InfoGrid>
      {asset.description && (
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="text-slate-500 text-sm mb-2">详细描述</div>
          <p className="text-slate-700 text-sm whitespace-pre-wrap">{asset.description}</p>
        </div>
      )}
      {asset.complianceNote && (
        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="text-slate-500 text-sm mb-2">合规说明</div>
          <p className="text-slate-700 text-sm">{asset.complianceNote}</p>
        </div>
      )}
    </Card>
  );
}
