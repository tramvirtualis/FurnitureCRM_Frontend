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
  canManageStores,
  StoreFormDialog,
  StoreTable,
  useSetStoreActive,
  useStores,
  type Store,
} from '@/features/stores'
import { useUrlFilters } from '@/hooks/useUrlFilters'

const PAGE_SIZE = 20

// ADMIN quản lý chi nhánh; vai trò khác chỉ xem
export default function StoresPage() {
  const { data: currentUser } = useCurrentUser()
  const canManage = canManageStores(currentUser?.role)
  const filters = useUrlFilters()
  const { data, isPending, isError, refetch } = useStores({ page: filters.page, size: PAGE_SIZE })

  // undefined: đóng; null: thêm mới; có chi nhánh: sửa
  const [formStore, setFormStore] = useState<Store | null | undefined>(undefined)
  const [deactivating, setDeactivating] = useState<Store | null>(null)
  const setActive = useSetStoreActive()

  const toggleActive = (store: Store) => {
    setActive.reset()
    if (store.active) setDeactivating(store)
    else setActive.mutate({ id: store.id, active: true })
  }
  const confirmDeactivate = () => {
    if (!deactivating) return
    setActive.mutate(
      { id: deactivating.id, active: false },
      { onSettled: () => setDeactivating(null) },
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Chi nhánh"
        description="Các cửa hàng của công ty; kho, nhóm, đơn hàng và dự án gắn với chi nhánh"
        actions={
          canManage && (
            <Button onClick={() => setFormStore(null)}>
              <Plus />
              Thêm chi nhánh
            </Button>
          )
        }
      />

      {setActive.isError && (
        <p role="alert" className="text-destructive text-sm">
          Không đổi được trạng thái chi nhánh.
        </p>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          {isPending ? (
            <LoadingState label="Đang tải danh sách chi nhánh..." />
          ) : isError ? (
            <ErrorState
              message="Không tải được danh sách chi nhánh."
              onRetry={() => void refetch()}
            />
          ) : data.content.length === 0 ? (
            <EmptyState
              title="Chưa có chi nhánh nào"
              description={canManage ? 'Thêm chi nhánh trước khi chia nhóm và kho.' : undefined}
            />
          ) : (
            <>
              <StoreTable
                stores={data.content}
                canManage={canManage}
                onEdit={setFormStore}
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

      <StoreFormDialog
        open={formStore !== undefined}
        onOpenChange={(open) => !open && setFormStore(undefined)}
        store={formStore ?? undefined}
      />
      <ConfirmDialog
        open={!!deactivating}
        onOpenChange={(open) => !open && setDeactivating(null)}
        title={`Ngừng hoạt động ${deactivating?.name ?? ''}?`}
        description="Kho, nhóm, đơn và dự án đang gắn giữ nguyên, nhưng không chọn chi nhánh này cho cái mới được nữa. Có thể mở lại sau."
        confirmLabel="Ngừng hoạt động"
        onConfirm={confirmDeactivate}
        pending={setActive.isPending}
      />
    </div>
  )
}
