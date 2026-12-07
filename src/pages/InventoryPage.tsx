import { ArrowDownToLine, ArrowLeftRight, History, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import OptionSelect from '@/components/common/OptionSelect'
import PageHeader from '@/components/common/PageHeader'
import PaginationBar from '@/components/common/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useCurrentUser } from '@/features/auth'
import {
  canManageStock,
  InventoryTable,
  StockMovementDialog,
  useInventories,
  useWarehouseOptions,
  type InventoryItem,
  type StockAction,
} from '@/features/inventory'
import { useSearchInput, useUrlFilters } from '@/hooks/useUrlFilters'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 20

// Mọi vai trò xem tồn để báo khách; chỉ ADMIN, MANAGER ghi phiếu kho
export default function InventoryPage() {
  const { data: currentUser } = useCurrentUser()
  const canManage = canManageStock(currentUser?.role)

  const filters = useUrlFilters()
  const q = filters.get('q')
  const warehouseId = filters.get('warehouseId')
  const search = useSearchInput(q, (value) => filters.update({ q: value || undefined }))
  const { data: warehouseOptions = [] } = useWarehouseOptions({ includeInactive: true })
  // null: đóng; có item là mở từ một dòng tồn (cố định kho và biến thể)
  const [stock, setStock] = useState<{ action: StockAction; item?: InventoryItem } | null>(null)

  const { data, isPending, isError, isPlaceholderData, refetch } = useInventories({
    q: q || undefined,
    warehouseId: warehouseId ? Number(warehouseId) : undefined,
    page: filters.page,
    size: PAGE_SIZE,
  })

  const hasFilters = !!(q || warehouseId)
  const clearFilters = () => {
    search.reset()
    filters.clear()
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tồn kho"
        description="Số đang có, đang giữ cho đơn và có thể bán ở từng kho"
        actions={
          canManage && (
            <>
              <Button variant="outline" asChild>
                <Link to="/inventory/movements">
                  <History />
                  Thẻ kho
                </Link>
              </Button>
              <Button variant="outline" onClick={() => setStock({ action: 'transfer' })}>
                <ArrowLeftRight />
                Chuyển kho
              </Button>
              <Button onClick={() => setStock({ action: 'receipt' })}>
                <ArrowDownToLine />
                Nhập kho
              </Button>
            </>
          )
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
              <Input
                type="search"
                aria-label="Tìm hàng trong kho"
                placeholder="Tìm theo tên sản phẩm hoặc SKU"
                className="pl-8"
                value={search.keyword}
                onChange={(event) => search.change(event.target.value)}
              />
            </div>
            <OptionSelect
              aria-label="Lọc theo kho"
              className="sm:w-56"
              value={warehouseId}
              onChange={(value) => filters.update({ warehouseId: value || undefined })}
              options={warehouseOptions}
              emptyLabel="Mọi kho"
            />
          </div>

          {isPending ? (
            <LoadingState label="Đang tải tồn kho..." />
          ) : isError ? (
            <ErrorState message="Không tải được tồn kho." onRetry={() => void refetch()} />
          ) : data.content.length === 0 ? (
            hasFilters ? (
              <EmptyState
                title="Không có hàng phù hợp"
                description="Thử đổi từ khóa hoặc kho."
                action={
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Xóa bộ lọc
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="Chưa có hàng trong kho"
                description={canManage ? 'Nhập kho để bắt đầu theo dõi tồn.' : undefined}
              />
            )
          ) : (
            <>
              <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
                <InventoryTable
                  items={data.content}
                  canManage={canManage}
                  onAction={(action, item) => setStock({ action, item })}
                />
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

      <StockMovementDialog
        action={stock?.action ?? null}
        item={stock?.item}
        onClose={() => setStock(null)}
      />
    </div>
  )
}
