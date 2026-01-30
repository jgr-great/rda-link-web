/**
 * 统一的分页组件
 */

interface PaginationProps {
    currentPage: number      // 1-indexed
    totalItems: number
    pageSize: number
    onPageChange: (page: number) => void
    className?: string
}

export function Pagination({
    currentPage,
    totalItems,
    pageSize,
    onPageChange,
    className = ''
}: PaginationProps) {
    const totalPages = Math.ceil(totalItems / pageSize)

    if (totalItems <= pageSize) {
        return null
    }

    return (
        <div className={`flex items-center justify-between mt-4 ${className}`}>
            <span className="text-sm text-slate-500">
                共 {totalItems} 条记录
                {totalPages > 1 && ` (第 ${currentPage} 页，共 ${totalPages} 页)`}
            </span>
            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                    className="px-3 py-1.5 text-sm border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    上一页
                </button>
                <span className="text-sm text-slate-600">
                    第 {currentPage} 页 / 共 {totalPages} 页
                </span>
                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                    className="px-3 py-1.5 text-sm border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    下一页
                </button>
            </div>
        </div>
    )
}
