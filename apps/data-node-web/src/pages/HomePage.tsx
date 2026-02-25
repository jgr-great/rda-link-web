import { Card } from '@rda-link/shared/components/ui/Card'

export function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <Card className="max-w-lg w-full text-center">
        <h1 className="text-2xl font-bold text-slate-900 mb-2">
          RDA Link — Data Node
        </h1>
        <p className="text-slate-500">
          资产文件管理、Merkle Tree 构建、Manifest 提交
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
          <PlaceholderCard title="资产管理" description="上传和管理资产文件" />
          <PlaceholderCard title="Merkle Tree" description="构建和查看状态树" />
          <PlaceholderCard title="Manifest" description="生成和提交清单" />
          <PlaceholderCard title="同步状态" description="与 Anchor 节点同步" />
        </div>
      </Card>
    </div>
  )
}

function PlaceholderCard({ title, description }: { title: string; description: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4 text-left">
      <div className="font-medium text-slate-800">{title}</div>
      <div className="text-xs text-slate-400 mt-1">{description}</div>
    </div>
  )
}
