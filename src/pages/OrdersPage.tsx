import { Plus } from 'lucide-react'
import { Link } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import PagedList from '@/components/common/PagedList'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  ORDER_STATUSES,
  OrderStatusOverview,
  OrderTable,
  useOrders,
  useOrderStatusCounts,
} from '@/features/orders'
import { StoreFilter } from '@/features/stores'
import { useUrlFilters } from '@/hooks/useUrlFilters'

const PAGE_SIZE = 20

// Route chỉ mở cho ADMIN, MANAGER, SALE; backend lọc đơn theo phạm vi của từng người
export default function OrdersPage() {
  const filters = useUrlFilters()
  const status = ORDER_STATUSES.find((s) => s === filters.get('status'))
  const customerId = filters.get('customerId') ? Number(filters.get('customerId')) : undefined
  const storeId = filters.get('storeId') ? Number(filters.get('storeId')) : undefined

  const query = useOrders({
    status,
    customerId,
    storeId,
    page: filters.page,
    size: PAGE_SIZE,
  })
  const overview = useOrderStatusCounts({ customerId, storeId })
  const hasFilters = !!(status || customerId || storeId)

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

      {/* Số đếm lỗi thì bỏ qua phần tổng quan, danh sách vẫn dùng được */}
      {!overview.isPending && !overview.isError && (
        <Card>
          <CardContent>
            <OrderStatusOverview
              counts={overview.counts}
              selected={status}
              onSelect={(next) => filters.update({ status: next })}
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <StoreFilter
            value={filters.get('storeId')}
            onChange={(value) => filters.update({ storeId: value || undefined })}
          />
          <PagedList
            query={query}
            loadingLabel="Đang tải danh sách đơn..."
            errorMessage="Không tải được danh sách đơn."
            onPageChange={filters.setPage}
            empty={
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
            }
          >
            {(orders) => <OrderTable orders={orders} />}
          </PagedList>
        </CardContent>
      </Card>
    </div>
  )
}
