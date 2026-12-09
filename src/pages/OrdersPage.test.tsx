import { fireEvent, screen, within } from '@testing-library/react'
import { searchOrders } from '@/features/orders/api'
import { anOrderSummary, pageOf, signInAs, aStore } from '@/test/fixtures'
import { renderApp } from '@/test/renderApp'
import { searchStores } from '@/features/stores/api'

vi.mock('@/features/auth/api')
vi.mock('@/features/orders/api')
vi.mock('@/features/stores/api')

describe('OrdersPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchStores).mockResolvedValue(
      pageOf([aStore(), aStore({ id: 2, code: 'HN', name: 'Chi nhánh Hà Nội' })]),
    )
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

  it('thanh phân bổ hiện số đơn từng trạng thái; bấm chú thích để lọc', async () => {
    signInAs('MANAGER', 2)
    const totals = { DRAFT: 4, CONFIRMED: 5, DELIVERED: 22, CANCELLED: 5 }
    vi.mocked(searchOrders).mockImplementation(async ({ status }) =>
      pageOf([anOrderSummary()], { totalElements: status ? totals[status] : 36 }),
    )
    const { router } = renderApp('/orders')

    const filters = await screen.findByRole('list', { name: 'Lọc theo trạng thái' })
    const delivered = await within(filters).findByRole('button', { name: /Đã giao\s*22\s*61%/ })
    expect(within(filters).getByRole('button', { name: /Tất cả\s*36/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    // Đếm theo từng trạng thái bằng trang 1 phần tử, không tải hết đơn
    expect(searchOrders).toHaveBeenCalledWith({
      status: 'DELIVERED',
      customerId: undefined,
      page: 0,
      size: 1,
    })

    fireEvent.click(delivered)
    expect(router.state.location.search).toBe('?status=DELIVERED')
    expect(delivered).toHaveAttribute('aria-pressed', 'true')

    // Bấm lại thì bỏ lọc
    fireEvent.click(delivered)
    expect(router.state.location.search).toBe('')
  })
})
