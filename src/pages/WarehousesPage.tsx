import { Plus } from 'lucide-react'
import { useState } from 'react'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import PaginationBar from '@/components/common/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth'
import {
  canManageWarehouses,
  useSetWarehouseActive,
  useWarehouses,
  WarehouseFormDialog,
  WarehouseTable,
  type Warehouse,
} from '@/features/inventory'
import { StoreFilter } from '@/features/stores'
import { useUrlFilters } from '@/hooks/useUrlFilters'
import { getProblemDetail } from '@/lib/apiClient'

const PAGE_SIZE = 20

// ADMIN quản lý kho; vai trò khác chỉ xem
export default function WarehousesPage() {
  const { data: currentUser } = useCurrentUser()
  const canManage = canManageWarehouses(currentUser?.role)
  const filters = useUrlFilters()
  const storeId = filters.get('storeId')
  const { data, isPending, isError, refetch } = useWarehouses({
    page: filters.page,
    size: PAGE_SIZE,
    storeId: storeId ? Number(storeId) : undefined,
  })

  // undefined: đóng; null: thêm mới; có kho: sửa
  const [formWarehouse, setFormWarehouse] = useState<Warehouse | null | undefined>(undefined)
  const [deactivating, setDeactivating] = useState<Warehouse | null>(null)
  const setActive = useSetWarehouseActive()

  const toggleActive = (warehouse: Warehouse) => {
    setActive.reset()
    if (warehouse.active) setDeactivating(warehouse)
    else setActive.mutate({ id: warehouse.id, active: true })
  }
  const confirmDeactivate = () => {
    if (!deactivating) return
    setActive.mutate(
      { id: deactivating.id, active: false },
      { onSettled: () => setDeactivating(null) },
    )
  }
  const activeError = setActive.isError
    ? getProblemDetail(setActive.error)?.code === 'WAREHOUSE_NOT_EMPTY'
      ? 'Kho còn hàng. Hãy chuyển hoặc xuất hết hàng trước khi ngừng dùng kho.'
      : 'Không đổi được trạng thái kho.'
    : null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Kho"
        description="Kho tổng và các showroom có giữ hàng"
        actions={
          canManage && (
            <Button onClick={() => setFormWarehouse(null)}>
              <Plus />
              Thêm kho
            </Button>
          )
        }
      />

      {activeError && (
        <p role="alert" className="text-destructive text-sm">
          {activeError}
        </p>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <StoreFilter
            value={storeId}
            onChange={(value) => filters.update({ storeId: value || undefined })}
          />
          {isPending ? (
            <LoadingState label="Đang tải danh sách kho..." />
          ) : isError ? (
            <ErrorState message="Không tải được danh sách kho." onRetry={() => void refetch()} />
          ) : data.content.length === 0 ? (
            <EmptyState
              title={storeId ? 'Chi nhánh này chưa có kho' : 'Chưa có kho nào'}
              description={canManage ? 'Thêm kho trước khi nhập hàng.' : undefined}
            />
          ) : (
            <>
              <WarehouseTable
                warehouses={data.content}
                canManage={canManage}
                onEdit={setFormWarehouse}
                onToggleActive={toggleActive}
              />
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

      <WarehouseFormDialog
        open={formWarehouse !== undefined}
        onOpenChange={(open) => !open && setFormWarehouse(undefined)}
        warehouse={formWarehouse ?? undefined}
      />
      <ConfirmDialog
        open={!!deactivating}
        onOpenChange={(open) => !open && setDeactivating(null)}
        title={`Ngừng dùng kho ${deactivating?.name ?? ''}?`}
        description="Kho sẽ không nhập xuất được nữa. Chỉ ngừng được kho đã hết hàng; có thể dùng lại sau."
        confirmLabel="Ngừng dùng"
        onConfirm={confirmDeactivate}
        pending={setActive.isPending}
      />
    </div>
  )
}
