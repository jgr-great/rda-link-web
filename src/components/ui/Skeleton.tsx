/**
 * 骨架屏组件
 */

interface SkeletonProps {
    className?: string
    variant?: 'text' | 'circle' | 'rect'
    width?: string | number
    height?: string | number
}

export function Skeleton({
    className = '',
    variant = 'rect',
    width,
    height
}: SkeletonProps) {
    const baseClasses = 'animate-pulse bg-slate-200'
    const variantClasses = variant === 'circle' ? 'rounded-full' : 'rounded'

    return (
        <div
            className={`${baseClasses} ${variantClasses} ${className}`}
            style={{
                width: typeof width === 'number' ? `${width}px` : width,
                height: typeof height === 'number' ? `${height}px` : height,
            }}
        />
    )
}

// 表格骨架屏
interface TableSkeletonProps {
    rows?: number
    columns?: number
}

export function TableSkeleton({ rows = 5, columns = 6 }: TableSkeletonProps) {
    return (
        <tbody>
            {Array.from({ length: rows }).map((_, i) => (
                <tr key={i}>
                    {Array.from({ length: columns }).map((_, j) => (
                        <td key={j} className="px-6 py-4">
                            <Skeleton height={16} width="80%" />
                        </td>
                    ))}
                </tr>
            ))}
        </tbody>
    )
}

// 卡片骨架屏
export function CardSkeleton({ className = '' }: { className?: string }) {
    return (
        <div className={`bg-white rounded-xl border border-slate-200 p-6 ${className}`}>
            <Skeleton height={20} width="40%" className="mb-4" />
            <Skeleton height={14} width="100%" className="mb-2" />
            <Skeleton height={14} width="80%" className="mb-2" />
            <Skeleton height={14} width="60%" />
        </div>
    )
}
