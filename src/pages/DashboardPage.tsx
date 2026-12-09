import { Clock, HandCoins, Truck, Undo2, UserPlus } from 'lucide-react'
import { Link } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { useCurrentUser, type Role } from '@/features/auth'
import {
  CollectionCard,
  CustomerFunnelCard,
  CustomersBySourceCard,
  GettingStarted,
  LowStockCard,
  OrderCycleCard,
  RevenueByMethodCard,
  RevenueByStoreCard,
  RevenueCard,
  StatTile,
  useDashboardSummary,
} from '@/features/dashboard'
import { ORDER_ROLES } from '@/features/orders'
import { StoreFilter } from '@/features/stores'
import { useUrlFilters } from '@/hooks/useUrlFilters'
import { formatCompactVND, formatVND } from '@/lib/format'

const SCOPE: Record<Role, string> = {
  ADMIN: 'Số liệu toàn công ty',
  MANAGER: 'Số liệu của các nhóm bạn quản lý',
  SALE: 'Số liệu khách và đơn bạn phụ trách',
  DESIGNER: '',
}

export default function DashboardPage() {
  const { data: user } = useCurrentUser()
  const role = user?.role
  const canSell = !!role && (ORDER_ROLES as readonly Role[]).includes(role)
  const filters = useUrlFilters()
  const storeParam = filters.get('storeId')
  const storeId = storeParam ? Number(storeParam) : undefined
  const { data, isPending, isError, refetch } = useDashboardSummary({ storeId, enabled: canSell })
  // Bấm số liệu thì sang danh sách đơn đã lọc cùng chi nhánh
  const ordersLink = (query = '') => {
    const params = new URLSearchParams(query)
    if (storeParam) params.set('storeId', storeParam)
    const search = params.toString()
    return search ? `/orders?${search}` : '/orders'
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Tổng quan"
        description={role ? SCOPE[role] : undefined}
        actions={
          canSell && (
            <StoreFilter
              value={storeParam}
              onChange={(value) => filters.update({ storeId: value || undefined })}
            />
          )
        }
      />

      {role && !canSell ? (
        <EmptyState
          title="Trang tổng quan bán hàng dành cho kinh doanh và quản lý"
          description="Bạn xem danh mục sản phẩm và tồn kho để tư vấn cho khách."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/products">Xem sản phẩm</Link>
            </Button>
          }
        />
      ) : isPending ? (
        <LoadingState label="Đang tải số liệu..." />
      ) : isError ? (
        <ErrorState message="Không tải được số liệu tổng quan." onRetry={() => void refetch()} />
      ) : (
        <>
          <GettingStarted
            onboarding={data.onboarding}
            canManageCatalog={role === 'ADMIN' || role === 'MANAGER'}
          />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile
              label="Còn phải thu"
              value={formatCompactVND(data.receivables.amount)}
              detail={`${data.receivables.orderCount} đơn chưa thu đủ`}
              icon={HandCoins}
              // Gồm cả đơn đã xác nhận lẫn đã giao; danh sách đơn chưa lọc được theo còn nợ
              to={ordersLink()}
            />
            <StatTile
              label="Đơn chờ giao"
              value={String(data.ordersAwaitingDelivery)}
              detail="Đã xác nhận, đang giữ hàng"
              icon={Truck}
              to={ordersLink('status=CONFIRMED')}
            />
            <StatTile
              label="Cần hoàn tiền"
              value={String(data.refundsDue.orderCount)}
              detail={
                data.refundsDue.orderCount > 0
                  ? `Đang giữ ${formatVND(data.refundsDue.amount)} của khách`
                  : 'Không có đơn hủy nào còn giữ tiền'
              }
              icon={data.refundsDue.orderCount > 0 ? Undo2 : Clock}
              attention={data.refundsDue.orderCount > 0}
              to={ordersLink('status=CANCELLED')}
            />
            <StatTile
              label="Khách mới tháng này"
              value={String(data.newCustomers.thisMonth)}
              detail={`Tháng trước ${data.newCustomers.lastMonth} khách`}
              icon={UserPlus}
              to="/customers"
            />
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <RevenueCard revenue={data.revenue} />
            </div>
            <LowStockCard lowStock={data.lowStock} />
          </div>

          <div className="grid items-start gap-6 md:grid-cols-2 xl:grid-cols-3">
            <CustomerFunnelCard funnel={data.customerFunnel} />
            <OrderCycleCard cycle={data.orderCycle} />
            <CollectionCard collection={data.collection} />
          </div>

          <div className="grid items-start gap-6 md:grid-cols-2">
            <RevenueByMethodCard items={data.revenueByMethod} />
            <CustomersBySourceCard items={data.customersBySource} />
          </div>

          {/* Một chi nhánh thì không có gì để so */}
          {data.revenueByStore.length > 1 && (
            <RevenueByStoreCard items={data.revenueByStore} selectedStoreId={storeId} />
          )}
        </>
      )}
    </div>
  )
}
