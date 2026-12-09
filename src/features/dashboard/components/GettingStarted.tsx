import { useNavigate } from 'react-router'
import CompletenessMeter from '@/components/common/CompletenessMeter'
import { Card, CardContent } from '@/components/ui/card'
import type { DashboardSummary } from '../types'

type Props = {
  onboarding: DashboardSummary['onboarding']
  // Chỉ ADMIN, MANAGER thêm sản phẩm và nhập kho; SALE chỉ còn bước tạo đơn
  canManageCatalog: boolean
}

// Các bước khởi đầu cho công ty mới, đếm bằng dữ liệu thật; làm xong hết thì trang không hiện thẻ này
export default function GettingStarted({ onboarding, canManageCatalog }: Props) {
  const navigate = useNavigate()
  const steps = [
    {
      label: 'Thêm sản phẩm đầu tiên',
      done: onboarding.hasProducts,
      onAdd: canManageCatalog ? () => navigate('/products') : undefined,
    },
    {
      label: 'Nhập hàng vào kho',
      done: onboarding.hasStock,
      onAdd: canManageCatalog ? () => navigate('/inventory') : undefined,
    },
    {
      label: 'Tạo đơn hàng đầu tiên',
      done: onboarding.hasOrders,
      onAdd: () => navigate('/orders/new'),
    },
  ].map((step) => ({ ...step, actionLabel: 'Làm ngay' }))

  if (steps.every((step) => step.done)) return null

  return (
    <Card>
      <CardContent>
        <CompletenessMeter
          title="Bắt đầu sử dụng"
          items={steps}
          doneText="Đã xong các bước khởi đầu"
          remainingText={(remaining) => (
            <>
              Còn <span className="font-semibold">{remaining} bước</span> nữa là bán hàng được trọn
              vòng.
            </>
          )}
        />
      </CardContent>
    </Card>
  )
}
