import type { BlockRecord } from "@/types/node";

interface BlockHistoryProps {
  blocks: BlockRecord[];
  className?: string;
}

export function BlockHistory({ blocks, className = "" }: BlockHistoryProps) {
  if (blocks.length === 0) {
    return (
      <div
        className={`bg-white border border-slate-200 rounded-lg p-6 ${className}`}
      >
        <h3 className="font-medium text-slate-900 mb-4">出块历史</h3>
        <p className="text-sm text-slate-500 text-center py-4">暂无记录</p>
      </div>
    );
  }

  return (
    <div
      className={`bg-white border border-slate-200 rounded-lg p-6 ${className}`}
    >
      <h3 className="font-medium text-slate-900 mb-4">出块历史</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="text-left py-2 text-slate-500 font-medium">
                时间
              </th>
              <th className="text-left py-2 text-slate-500 font-medium">
                区块高度
              </th>
              <th className="text-left py-2 text-slate-500 font-medium">
                交易数
              </th>
              <th className="text-left py-2 text-slate-500 font-medium">
                Gas Used
              </th>
            </tr>
          </thead>
          <tbody>
            {blocks.slice(0, 10).map((block, index) => (
              <tr key={index} className="border-b border-slate-50">
                <td className="py-2 text-slate-500">
                  {new Date(block.timestamp).toLocaleTimeString("zh-CN")}
                </td>
                <td className="py-2 font-mono text-slate-900">
                  #{block.blockNumber.toLocaleString()}
                </td>
                <td className="py-2 text-slate-900">{block.transactions}</td>
                <td className="py-2 text-slate-900">
                  {block.gasUsed.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
