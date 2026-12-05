import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import PaginationBar from '@/components/common/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  CUSTOMER_SOURCES,
  CUSTOMER_STATUSES,
  CustomerFilters,
  CustomerFormDialog,
  CustomerTable,
  useCustomers,
} from '@/features/customers'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 20
const SEARCH_DELAY_MS = 300

const parseOption = <T extends string>(value: string | null, options: readonly T[]) =>
  options.find((option) => option === value)

// Bộ lọc nằm trên URL (?q=&source=&status=&page=) để bấm Back, tải lại hay gửi link vẫn giữ nguyên
export default function CustomersPage() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q') ?? ''
  const source = parseOption(searchParams.get('source'), CUSTOMER_SOURCES)
  const status = parseOption(searchParams.get('status'), CUSTOMER_STATUSES)
  // Trên URL đếm trang từ 1 cho dễ đọc, API đếm từ 0
  const page = Math.max(0, (Number(searchParams.get('page')) || 1) - 1)

  const [keyword, setKeyword] = useState(q)
  const [creating, setCreating] = useState(false)
  const searchTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(searchTimer.current), [])

  const { data, isPending, isError, isPlaceholderData, refetch } = useCustomers({
    q: q || undefined,
    source,
    status,
    page,
    size: PAGE_SIZE,
  })

  const updateParams = (changes: Record<string, string | undefined>) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true },
    )

  // Gõ xong mới tìm, tránh gọi API theo từng phím
  const changeKeyword = (value: string) => {
    setKeyword(value)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(
      () => updateParams({ q: value.trim() || undefined, page: undefined }),
      SEARCH_DELAY_MS,
    )
  }

  const clearFilters = () => {
    clearTimeout(searchTimer.current)
    setKeyword('')
    setSearchParams({}, { replace: true })
  }

  const hasFilters = !!(q || source || status)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Khách hàng"
        description="Khách bán lẻ và khách làm nội thất trọn gói"
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus />
            Thêm khách hàng
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4">
          <CustomerFilters
            keyword={keyword}
            source={source}
            status={status}
            onKeywordChange={changeKeyword}
            onSourceChange={(value) => updateParams({ source: value, page: undefined })}
            onStatusChange={(value) => updateParams({ status: value, page: undefined })}
          />

          {isPending ? (
            <LoadingState label="Đang tải danh sách khách hàng..." />
          ) : isError ? (
            <ErrorState
              message="Không tải được danh sách khách hàng."
              onRetry={() => void refetch()}
            />
          ) : data.content.length === 0 ? (
            hasFilters ? (
              <EmptyState
                title="Không có khách hàng phù hợp"
                description="Thử đổi từ khóa hoặc bộ lọc."
                action={
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Xóa bộ lọc
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="Chưa có khách hàng nào"
                description="Thêm khách đầu tiên để bắt đầu chăm sóc."
              />
            )
          ) : (
            <>
              <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
                <CustomerTable customers={data.content} />
              </div>
              <PaginationBar
                page={data.number}
                totalPages={data.totalPages}
                totalElements={data.totalElements}
                onPageChange={(next) =>
                  updateParams({ page: next > 0 ? String(next + 1) : undefined })
                }
              />
            </>
          )}
        </CardContent>
      </Card>

      <CustomerFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(customer) => navigate(`/customers/${customer.id}`)}
      />
    </div>
  )
}
