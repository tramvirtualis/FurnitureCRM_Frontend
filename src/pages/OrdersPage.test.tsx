import { screen, within } from '@testing-library/react'
import { searchOrders } from '@/features/orders/api'
import { anOrderSummary, pageOf, signInAs } from '@/test/fixtures'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/orders/api')

describe('OrdersPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchOrders).mockResolvedValue(
      pageOf([
        anOrderSummary(),
        anOrderSummary({ id: 2, code: 'DH000002', status: 'CANCELLED', total: 3200000 }),
      ]),
    )
  })

  it('hiện mã đơn, khách, trạng thái, tổng tiền và đọc bộ lọc từ URL', async () => {
    signInAs('SALE', 3)
    renderApp('/orders?status=CONFIRMED&customerId=5')

    const row = (await screen.findByRole('link', { name: 'DH000001' })).closest('tr')!
    expect(within(row).getByText('Nguyễn Thị Lan')).toBeInTheDocument()
    expect(within(row).getByText('Đã xác nhận')).toBeInTheDocument()
    expect(within(row).getByText(/^27\.500\.000/)).toBeInTheDocument()
    expect(searchOrders).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'CONFIRMED', customerId: 5, page: 0 }),
    )
    expect(screen.getByRole('link', { name: 'Tạo đơn' })).toHaveAttribute('href', '/orders/new')
  })

  it('báo không có quyền khi nhân viên thiết kế mở trang', async () => {
    signInAs('DESIGNER')
    renderApp('/orders')

    expect(await screen.findByText('Bạn không có quyền xem trang này')).toBeInTheDocument()
    expect(searchOrders).not.toHaveBeenCalled()
  })
})
