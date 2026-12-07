import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import OptionSelect from '@/components/common/OptionSelect'
import PageHeader from '@/components/common/PageHeader'
import PaginationBar from '@/components/common/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ORDER_STATUS_LABELS, ORDER_STATUSES, OrderTable, useOrders } from '@/features/orders'
import { useUrlFilters } from '@/hooks/useUrlFilters'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 20

const STATUS_OPTIONS = ORDER_STATUSES.map((value) => ({
  value,
  label: ORDER_STATUS_LABELS[value],
}))

// Route chỉ mở cho ADMIN, MANAGER, SALE; backend lọc đơn theo phạm vi của từng người
export default function OrdersPage() {
  const filters = useUrlFilters()
  const status = ORDER_STATUSES.find((s) => s === filters.get('status'))
  const customerId = filters.get('customerId')

  const { data, isPending, isError, isPlaceholderData, refetch } = useOrders({
    status,
    customerId: customerId ? Number(customerId) : undefined,
    page: filters.page,
    size: PAGE_SIZE,
  })
  const hasFilters = !!(status || customerId)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Đơn hàng"
        description="Đơn bán lẻ tại showroom và online"
        actions={
          <Button asChild>
            <Link to="/orders/new">
              <Plus />
              Tạo đơn
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4">
          <OptionSelect
            aria-label="Lọc theo trạng thái"
            className="sm:w-56"
            value={status ?? ''}
            onChange={(value) => filters.update({ status: value || undefined })}
            options={STATUS_OPTIONS}
            emptyLabel="Mọi trạng thái"
          />

          {isPending ? (
            <LoadingState label="Đang tải danh sách đơn..." />
          ) : isError ? (
            <ErrorState message="Không tải được danh sách đơn." onRetry={() => void refetch()} />
          ) : data.content.length === 0 ? (
            hasFilters ? (
              <EmptyState
                title="Không có đơn phù hợp"
                action={
                  <Button variant="outline" size="sm" onClick={filters.clear}>
                    Xóa bộ lọc
                  </Button>
                }
              />
            ) : (
              <EmptyState title="Chưa có đơn nào" description="Tạo đơn đầu tiên cho khách." />
            )
          ) : (
            <>
              <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
                <OrderTable orders={data.content} />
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
    </div>
  )
}
