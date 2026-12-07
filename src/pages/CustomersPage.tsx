import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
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
import { useSearchInput, useUrlFilters } from '@/hooks/useUrlFilters'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 20

const parseOption = <T extends string>(value: string, options: readonly T[]) =>
  options.find((option) => option === value)

export default function CustomersPage() {
  const navigate = useNavigate()
  const filters = useUrlFilters()
  const q = filters.get('q')
  const source = parseOption(filters.get('source'), CUSTOMER_SOURCES)
  const status = parseOption(filters.get('status'), CUSTOMER_STATUSES)
  const search = useSearchInput(q, (value) => filters.update({ q: value || undefined }))
  const [creating, setCreating] = useState(false)

  const { data, isPending, isError, isPlaceholderData, refetch } = useCustomers({
    q: q || undefined,
    source,
    status,
    page: filters.page,
    size: PAGE_SIZE,
  })

  const clearFilters = () => {
    search.reset()
    filters.clear()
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
            keyword={search.keyword}
            source={source}
            status={status}
            onKeywordChange={search.change}
            onSourceChange={(value) => filters.update({ source: value })}
            onStatusChange={(value) => filters.update({ status: value })}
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
                onPageChange={filters.setPage}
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
