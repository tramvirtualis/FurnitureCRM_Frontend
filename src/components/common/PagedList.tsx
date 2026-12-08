import type { ReactNode } from 'react'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PaginationBar from '@/components/common/PaginationBar'
import { cn } from '@/lib/utils'
import type { Page } from '@/types/api'

type Props<T> = {
  // Kết quả useQuery của một danh sách phân trang
  query: {
    data: Page<T> | undefined
    isPending: boolean
    isError: boolean
    isPlaceholderData: boolean
    refetch: () => unknown
  }
  loadingLabel: string
  errorMessage: string
  // Hiện khi trang không có dòng nào (thường là EmptyState, khác nhau khi đang lọc)
  empty: ReactNode
  onPageChange: (page: number) => void
  children: (rows: T[]) => ReactNode
}

// Phần thân dùng chung của mọi danh sách: đang tải, lỗi, rỗng, hoặc bảng kèm phân trang.
// Trong lúc tải trang hay bộ lọc mới, bảng cũ mờ đi thay vì nhấp nháy
export default function PagedList<T>({
  query,
  loadingLabel,
  errorMessage,
  empty,
  onPageChange,
  children,
}: Props<T>) {
  const { data, isPending, isError, isPlaceholderData, refetch } = query

  if (isPending) return <LoadingState label={loadingLabel} />
  if (isError || !data) {
    return <ErrorState message={errorMessage} onRetry={() => void refetch()} />
  }
  if (data.content.length === 0) return <>{empty}</>

  return (
    <>
      <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
        {children(data.content)}
      </div>
      <PaginationBar
        page={data.number}
        totalPages={data.totalPages}
        totalElements={data.totalElements}
        onPageChange={onPageChange}
      />
    </>
  )
}
