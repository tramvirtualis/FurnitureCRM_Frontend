import { ArrowLeft, Ban, CheckCircle2, Pencil, Truck } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  CancelOrderDialog,
  OrderLineTable,
  OrderStatusBadge,
  useCancelOrder,
  useConfirmOrder,
  useDeliverOrder,
  useOrder,
} from '@/features/orders'
import { OrderPaymentsCard, useOrderPayments } from '@/features/payments'
import { getProblemDetail } from '@/lib/apiClient'
import { formatDateTime, formatVND } from '@/lib/format'

const backLink = (
  <Link to="/orders" className="inline-flex items-center gap-1 hover:underline">
    <ArrowLeft className="size-3.5" />
    Đơn hàng
  </Link>
)

// Thao tác hỏi lại trước khi làm (xác nhận giữ hàng, giao xuất kho)
type PendingAction = 'confirm' | 'deliver' | null

export default function OrderDetailPage() {
  const orderId = Number(useParams().id)
  const validId = Number.isInteger(orderId) && orderId > 0
  const { data: order, isPending, isError, error, refetch } = useOrder(orderId, validId)
  // Dùng chung cache với thẻ thanh toán; để nhắc khi giao đơn chưa thu đủ
  const { data: payments } = useOrderPayments(orderId, validId)

  const confirm = useConfirmOrder()
  const deliver = useDeliverOrder()
  const cancel = useCancelOrder()
  const [pendingAction, setPendingAction] = useState<PendingAction>(null)
  const [cancelling, setCancelling] = useState(false)

  if (!validId || getProblemDetail(error)?.status === 404) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader breadcrumb={backLink} title="Không tìm thấy đơn hàng" />
        <EmptyState
          title="Đơn không tồn tại hoặc bạn không có quyền xem."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/orders">Về danh sách đơn</Link>
            </Button>
          }
        />
      </div>
    )
  }
  if (isPending) return <LoadingState label="Đang tải đơn hàng..." />
  if (isError) {
    return <ErrorState message="Không tải được đơn hàng." onRetry={() => void refetch()} />
  }

  const failed = [confirm, deliver, cancel].find((m) => m.isError)
  // Backend nêu rõ SKU, kho khi thiếu hàng nên hiện nguyên thông báo
  const actionError = failed
    ? (getProblemDetail(failed.error)?.detail ?? 'Thao tác không thành công.')
    : null
  const resetErrors = () => [confirm, deliver, cancel].forEach((m) => m.reset())

  const runPendingAction = () => {
    const mutation = pendingAction === 'confirm' ? confirm : deliver
    mutation.mutate(order.id, { onSettled: () => setPendingAction(null) })
  }

  // Giao khi chưa thu đủ vẫn được (khách trả nốt khi nhận hàng), chỉ nhắc để người giao biết
  const unpaidNotice = payments?.remaining
    ? ` Khách còn ${formatVND(payments.remaining)} chưa thanh toán; nhớ thu khi giao.`
    : ''

  const canEdit = order.status === 'DRAFT'
  const canCancel = order.status === 'DRAFT' || order.status === 'CONFIRMED'

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumb={backLink}
        title={
          <>
            <span className="font-mono">{order.code}</span>
            <OrderStatusBadge status={order.status} />
          </>
        }
        description={order.customerName ?? 'Khách đã xóa'}
        actions={
          <>
            {canEdit && (
              <Button variant="outline" asChild>
                <Link to={`/orders/${order.id}/edit`}>
                  <Pencil />
                  Sửa
                </Link>
              </Button>
            )}
            {canCancel && (
              <Button
                variant="outline"
                onClick={() => {
                  resetErrors()
                  setCancelling(true)
                }}
              >
                <Ban />
                Hủy đơn
              </Button>
            )}
            {order.status === 'DRAFT' && (
              <Button
                onClick={() => {
                  resetErrors()
                  setPendingAction('confirm')
                }}
              >
                <CheckCircle2 />
                Xác nhận đơn
              </Button>
            )}
            {order.status === 'CONFIRMED' && (
              <Button
                onClick={() => {
                  resetErrors()
                  setPendingAction('deliver')
                }}
              >
                <Truck />
                Giao hàng
              </Button>
            )}
          </>
        }
      />

      {actionError && (
        <p role="alert" className="text-destructive text-sm">
          {actionError}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Dòng hàng</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderLineTable order={order} />
        </CardContent>
      </Card>

      <OrderPaymentsCard orderId={order.id} />

      <Card>
        <CardHeader>
          <CardTitle>Thông tin</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
            <InfoItem label="Khách hàng">
              {order.customerName && (
                <Link to={`/customers/${order.customerId}`} className="hover:underline">
                  {order.customerName}
                </Link>
              )}
            </InfoItem>
            <InfoItem label="Phụ trách">{order.ownerName}</InfoItem>
            <InfoItem label="Ghi chú">{order.note}</InfoItem>
            <InfoItem label="Người tạo">
              {order.createdByName} · {formatDateTime(order.createdAt)}
            </InfoItem>
            {order.confirmedAt && (
              <InfoItem label="Xác nhận lúc">{formatDateTime(order.confirmedAt)}</InfoItem>
            )}
            {order.deliveredAt && (
              <InfoItem label="Giao lúc">{formatDateTime(order.deliveredAt)}</InfoItem>
            )}
            {order.cancelledAt && (
              <InfoItem label="Hủy lúc">
                {formatDateTime(order.cancelledAt)} · {order.cancelReason}
              </InfoItem>
            )}
          </dl>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={pendingAction !== null}
        onOpenChange={(open) => !open && setPendingAction(null)}
        title={
          pendingAction === 'confirm' ? `Xác nhận đơn ${order.code}?` : `Giao đơn ${order.code}?`
        }
        description={
          pendingAction === 'confirm'
            ? 'Hàng của mọi dòng sẽ được giữ ở kho xuất. Thiếu hàng ở một dòng thì cả đơn không được xác nhận. Sau khi xác nhận không sửa đơn được nữa.'
            : `Hàng sẽ được xuất khỏi kho và ghi vào thẻ kho. Đơn đã giao không hủy được.${unpaidNotice}`
        }
        confirmLabel={pendingAction === 'confirm' ? 'Xác nhận đơn' : 'Đã giao hàng'}
        onConfirm={runPendingAction}
        pending={confirm.isPending || deliver.isPending}
      />
      <CancelOrderDialog
        open={cancelling}
        onOpenChange={setCancelling}
        order={order}
        pending={cancel.isPending}
        onConfirm={(reason) =>
          cancel.mutate({ id: order.id, reason }, { onSettled: () => setCancelling(false) })
        }
      />
    </div>
  )
}

function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="mt-0.5">
        {children || <span className="text-muted-foreground">Chưa có</span>}
      </dd>
    </div>
  )
}
