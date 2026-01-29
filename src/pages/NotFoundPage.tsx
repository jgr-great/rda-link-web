import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-16">
      <div className="text-6xl mb-4">🔍</div>
      <h1 className="text-2xl font-bold text-slate-900 mb-2">页面未找到</h1>
      <p className="text-slate-500 mb-6">抱歉，您访问的页面不存在</p>
      <Link
        to="/"
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        返回首页
      </Link>
    </div>
  )
}
