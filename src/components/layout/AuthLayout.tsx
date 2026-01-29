import { Outlet, Link } from 'react-router-dom'

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <header className="py-6 px-8">
        <Link to="/" className="text-xl font-bold text-slate-900">
          RDA Link
        </Link>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center p-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="py-6 px-8 text-center text-sm text-slate-500">
        &copy; 2026 RDA Link. 基于 NATP 协议构建。
      </footer>
    </div>
  )
}
