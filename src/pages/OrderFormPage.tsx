import { ArrowLeft } from 'lucide-react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import {
  emptyOrderForm,
  OrderForm,
  toOrderForm,
  useCreateOrder,
  useOrder,
  useUpdateOrder,
} from '@/features/orders'
import { getProblemDetail } from '@/lib/apiClient'

// Tạo đơn (/orders/new) và sửa đơn nháp (/orders/:id/edit)
export default function OrderFormPage() {
  const navigate = useNavigate()
  const rawId = useParams().id
  const orderId = rawId ? Number(rawId) : null
  const isEdit = orderId !== null
  const validId = !isEdit || (Number.isInteger(orderId) && orderId > 0)

  const {
    data: order,
    isPending,
    isError,
    error,
    refetch,
  } = useOrder(orderId ?? 0, isEdit && validId)
  // Mở từ trang khách ("Tạo đơn") thì khách được chọn sẵn
  const presetCustomer = presetCustomerOf(useLocation().state)
  const create = useCreateOrder()
  const update = useUpdateOrder(orderId ?? 0)

  const backTo = isEdit ? `/orders/${orderId}` : '/orders'
  const backLink = (
    <Link to={backTo} className="inline-flex items-center gap-1 hover:underline">
      <ArrowLeft className="size-3.5" />
      {isEdit ? 'Chi tiết đơn' : 'Đơn hàng'}
    </Link>
  )

  if (isEdit) {
    if (!validId || getProblemDetail(error)?.status === 404) {
      return (
        <div className="flex flex-col gap-6">
          <PageHeader breadcrumb={backLink} title="Không tìm thấy đơn hàng" />
          <EmptyState title="Đơn không tồn tại hoặc bạn không có quyền xem." />
        </div>
      )
    }
    if (isPending) return <LoadingState label="Đang tải đơn hàng..." />
    if (isError) {
      return <ErrorState message="Không tải được đơn hàng." onRetry={() => void refetch()} />
    }
    if (order.status !== 'DRAFT') {
      return (
        <div className="flex flex-col gap-6">
          <PageHeader breadcrumb={backLink} title={`Đơn ${order.code}`} />
          <EmptyState
            title="Chỉ sửa được đơn nháp"
            description="Đơn đã xác nhận thì hủy rồi tạo đơn mới."
            action={
              <Button variant="outline" size="sm" asChild>
                <Link to={backTo}>Về chi tiết đơn</Link>
              </Button>
            }
          />
        </div>
      )
    }
  }

  const mutation = isEdit ? update : create

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumb={backLink}
        title={order ? `Sửa đơn ${order.code}` : 'Tạo đơn hàng'}
        description="Đơn được lưu ở trạng thái nháp; xác nhận đơn để giữ hàng ở kho."
      />
      <OrderForm
        key={order?.updatedAt ?? 'new'}
        defaultValues={order ? toOrderForm(order) : emptyOrderForm(presetCustomer)}
        currentStore={order ? { id: order.storeId, name: order.storeName } : undefined}
        submitLabel={isEdit ? 'Lưu thay đổi' : 'Tạo đơn nháp'}
        pending={mutation.isPending}
        onCancel={() => navigate(backTo)}
        onSubmit={(body, onError) =>
          mutation.mutate(body, {
            onSuccess: (saved) => navigate(`/orders/${saved.id}`),
            onError,
          })
        }
      />
    </div>
  )
}

function presetCustomerOf(state: unknown): { id: number; label: string } | undefined {
  if (typeof state !== 'object' || state === null || !('customer' in state)) return undefined
  const customer: unknown = state.customer
  if (
    typeof customer === 'object' &&
    customer !== null &&
    'id' in customer &&
    typeof customer.id === 'number' &&
    'label' in customer &&
    typeof customer.label === 'string'
  ) {
    return { id: customer.id, label: customer.label }
  }
  return undefined
}
