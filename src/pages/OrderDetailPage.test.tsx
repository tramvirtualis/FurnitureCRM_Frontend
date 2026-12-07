import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { cancelOrder, confirmOrder, deliverOrder, getOrder } from '@/features/orders/api'
import { anOrder, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/orders/api')

describe('OrderDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getOrder).mockResolvedValue(anOrder())
  })

  it('đơn nháp: hiện dòng hàng, tiền backend tính và các nút sửa, hủy, xác nhận', async () => {
    signInAs('SALE', 3)
    renderApp('/orders/1')

    expect(await screen.findByRole('heading', { name: /DH000001/ })).toBeInTheDocument()
    expect(screen.getByText('Sofa góc Elba')).toBeInTheDocument()
    expect(screen.getByText(/^24\.500\.000/)).toBeInTheDocument()
    const total = screen.getByText('Tổng cộng').closest('tr')!
    expect(within(total).getByText(/^27\.500\.000/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Sửa' })).toHaveAttribute('href', '/orders/1/edit')
    expect(screen.getByRole('button', { name: 'Hủy đơn' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Giao hàng' })).not.toBeInTheDocument()
  })

  it('xác nhận thiếu hàng thì hiện thông báo backend nêu rõ SKU', async () => {
    signInAs('SALE', 3)
    vi.mocked(confirmOrder).mockRejectedValue(
      problemError(409, 'INVENTORY_INSUFFICIENT', {
        detail: 'Không đủ hàng có thể bán cho SF-ELBA-XAM (Xám, 2m4) tại Showroom Quận 1.',
      }),
    )
    renderApp('/orders/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Xác nhận đơn' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Xác nhận đơn' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Không đủ hàng có thể bán cho SF-ELBA-XAM',
    )
    expect(confirmOrder).toHaveBeenCalledWith(1, expect.anything())
  })

  it('giao đơn đã xác nhận; đơn đã giao không còn nút thao tác', async () => {
    signInAs('MANAGER', 2)
    vi.mocked(getOrder).mockResolvedValue(anOrder({ status: 'CONFIRMED' }))
    vi.mocked(deliverOrder).mockResolvedValue(
      anOrder({ status: 'DELIVERED', deliveredAt: '2026-12-03T03:00:00Z' }),
    )
    renderApp('/orders/1')

    expect(await screen.findByRole('button', { name: 'Hủy đơn' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Sửa' })).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Giao hàng' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Đã giao hàng' }))

    expect(await screen.findByText('Đã giao')).toBeInTheDocument()
    expect(screen.getByText('Giao lúc')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hủy đơn' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Giao hàng' })).not.toBeInTheDocument()
  })

  it('hủy đơn phải ghi lý do', async () => {
    signInAs('SALE', 3)
    vi.mocked(cancelOrder).mockResolvedValue(
      anOrder({
        status: 'CANCELLED',
        cancelReason: 'Khách đổi ý',
        cancelledAt: '2026-12-03T03:00:00Z',
      }),
    )
    renderApp('/orders/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Hủy đơn' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hủy đơn' }))
    expect(await within(dialog).findByText('Vui lòng ghi lý do hủy')).toBeInTheDocument()
    expect(cancelOrder).not.toHaveBeenCalled()

    fireEvent.change(within(dialog).getByLabelText(/Lý do hủy/), {
      target: { value: 'Khách đổi ý' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hủy đơn' }))

    await waitFor(() => expect(cancelOrder).toHaveBeenCalledWith(1, 'Khách đổi ý'))
    expect(await screen.findByText(/Khách đổi ý/)).toBeInTheDocument()
  })

  it('báo không tìm thấy khi đơn ngoài phạm vi', async () => {
    signInAs('SALE', 9)
    vi.mocked(getOrder).mockRejectedValue(problemError(404, 'ORDER_NOT_FOUND'))
    renderApp('/orders/99')

    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy đơn hàng' }),
    ).toBeInTheDocument()
  })
})
