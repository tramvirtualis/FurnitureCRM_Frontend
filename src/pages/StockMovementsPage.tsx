import { ArrowLeft, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import OptionSelect from '@/components/common/OptionSelect'
import PageHeader from '@/components/common/PageHeader'
import PaginationBar from '@/components/common/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  MOVEMENT_TYPE_LABELS,
  MovementTable,
  useMovements,
  useReverseMovement,
  useWarehouseOptions,
  type StockMovement,
} from '@/features/inventory'
import { useUrlFilters } from '@/hooks/useUrlFilters'
import { getProblemDetail } from '@/lib/apiClient'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 20

const REVERSE_ERRORS: Record<string, string> = {
  MOVEMENT_ALREADY_REVERSED: 'Phiếu này đã được đảo trước đó.',
  INVENTORY_INSUFFICIENT:
    'Không đảo được: kho không còn đủ hàng có thể bán để trừ lại (một phần đã xuất hoặc đang giữ cho đơn).',
  WAREHOUSE_INACTIVE: 'Không đảo được: kho đã ngừng dùng.',
}

const backLink = (
  <Link to="/inventory" className="inline-flex items-center gap-1 hover:underline">
    <ArrowLeft className="size-3.5" />
    Tồn kho
  </Link>
)

// Thẻ kho: lịch sử mọi phiếu nhập, xuất, kiểm kê, chuyển kho. Route chỉ mở cho ADMIN, MANAGER
export default function StockMovementsPage() {
  const filters = useUrlFilters()
  const warehouseId = filters.get('warehouseId')
  const variantId = filters.get('variantId')
  const { data: warehouseOptions = [] } = useWarehouseOptions({ includeInactive: true })

  const { data, isPending, isError, isPlaceholderData, refetch } = useMovements({
    warehouseId: warehouseId ? Number(warehouseId) : undefined,
    variantId: variantId ? Number(variantId) : undefined,
    page: filters.page,
    size: PAGE_SIZE,
  })

  const reverse = useReverseMovement()
  const [reversing, setReversing] = useState<StockMovement | null>(null)
  const confirmReverse = () => {
    if (!reversing) return
    reverse.mutate({ id: reversing.id, note: null }, { onSettled: () => setReversing(null) })
  }
  const reverseError = reverse.isError
    ? (REVERSE_ERRORS[getProblemDetail(reverse.error)?.code ?? ''] ?? 'Không đảo được phiếu.')
    : null

  // Lọc theo một biến thể thì lấy tên từ dòng đầu tiên (cùng biến thể)
  const variantLabel = variantId && data?.content[0]?.sku

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumb={backLink}
        title="Thẻ kho"
        description="Mọi phiếu nhập, xuất, kiểm kê, chuyển kho. Ghi nhầm thì đảo phiếu, không sửa hay xóa."
      />

      {reverseError && (
        <p role="alert" className="text-destructive text-sm">
          {reverseError}
        </p>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <OptionSelect
              aria-label="Lọc theo kho"
              className="sm:w-56"
              value={warehouseId}
              onChange={(value) => filters.update({ warehouseId: value || undefined })}
              options={warehouseOptions}
              emptyLabel="Mọi kho"
            />
            {variantId && (
              <Button
                variant="secondary"
                size="sm"
                className="self-start"
                onClick={() => filters.update({ variantId: undefined })}
              >
                Chỉ biến thể {variantLabel || `#${variantId}`}
                <X />
              </Button>
            )}
          </div>

          {isPending ? (
            <LoadingState label="Đang tải thẻ kho..." />
          ) : isError ? (
            <ErrorState message="Không tải được thẻ kho." onRetry={() => void refetch()} />
          ) : data.content.length === 0 ? (
            <EmptyState title="Chưa có phiếu kho nào" />
          ) : (
            <>
              <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
                <MovementTable
                  movements={data.content}
                  onReverse={(movement) => {
                    reverse.reset()
                    setReversing(movement)
                  }}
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

      <ConfirmDialog
        open={!!reversing}
        onOpenChange={(open) => !open && setReversing(null)}
        title={`Đảo phiếu #${reversing?.id ?? ''}?`}
        description={
          reversing
            ? `Ghi một phiếu ngược lại phiếu ${MOVEMENT_TYPE_LABELS[reversing.type].toLowerCase()} ${
                reversing.quantity > 0 ? '+' : ''
              }${reversing.quantity} ${reversing.sku ?? ''} tại ${reversing.warehouseName}. Mỗi phiếu chỉ đảo được một lần.`
            : ''
        }
        confirmLabel="Đảo phiếu"
        onConfirm={confirmReverse}
        pending={reverse.isPending}
      />
    </div>
  )
}
