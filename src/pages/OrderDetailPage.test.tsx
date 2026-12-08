import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { cancelOrder, confirmOrder, deliverOrder, getOrder } from '@/features/orders/api'
import { getOrderPayments, recordOrderPayment, voidOrderPayment } from '@/features/payments/api'
import { anOrder, anOrderPayments, aPayment, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/orders/api')
vi.mock('@/features/payments/api')

// Đơn nháp chưa có phiếu nào
const unpaidDraft = () =>
  anOrderPayments({
    orderStatus: 'DRAFT',
    paid: 0,
    remaining: 27500000,
    status: 'UNPAID',
    payments: [],
  })

describe('OrderDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getOrder).mockResolvedValue(anOrder())
    vi.mocked(getOrderPayments).mockResolvedValue(unpaidDraft())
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
    // Đơn nháp: bước đang chờ là xác nhận
    const progress = screen.getByRole('list', { name: 'Tiến trình đơn' })
    expect(within(progress).getByText('Xác nhận').closest('li')).toHaveAttribute(
      'aria-current',
      'step',
    )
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
    // Mốc giao hàng hiện ở tiến trình đơn, theo giờ Việt Nam
    const progress = screen.getByRole('list', { name: 'Tiến trình đơn' })
    const deliveredStep = within(progress).getByText('Giao hàng').closest('li')!
    expect(within(deliveredStep).getByText('03/12/2026 10:00')).toBeInTheDocument()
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
    // Đơn nháp bị hủy: tiến trình dừng ở bước hủy kèm lý do, không còn bước giao
    const progress = await screen.findByRole('list', { name: 'Tiến trình đơn' })
    expect(await within(progress).findByText('Khách đổi ý')).toBeInTheDocument()
    expect(within(progress).queryByText('Giao hàng')).not.toBeInTheDocument()
  })

  it('báo không tìm thấy khi đơn ngoài phạm vi', async () => {
    signInAs('SALE', 9)
    vi.mocked(getOrder).mockRejectedValue(problemError(404, 'ORDER_NOT_FOUND'))
    renderApp('/orders/99')

    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy đơn hàng' }),
    ).toBeInTheDocument()
  })

  describe('thanh toán', () => {
    beforeEach(() => {
      vi.mocked(getOrder).mockResolvedValue(anOrder({ status: 'CONFIRMED' }))
      vi.mocked(getOrderPayments).mockResolvedValue(anOrderPayments())
    })

    it('đơn nháp chưa thu được tiền', async () => {
      signInAs('SALE', 3)
      vi.mocked(getOrder).mockResolvedValue(anOrder())
      vi.mocked(getOrderPayments).mockResolvedValue(unpaidDraft())
      renderApp('/orders/1')

      expect(await screen.findByText('Xác nhận đơn rồi mới thu tiền được.')).toBeInTheDocument()
      expect(screen.getByText('Chưa có phiếu thu nào.')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Ghi phiếu thu' })).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Hoàn tiền' })).not.toBeInTheDocument()
    })

    it('hiện số đã cọc, còn phải thu và phiếu; nhân viên bán hàng không hủy được phiếu', async () => {
      signInAs('SALE', 3)
      renderApp('/orders/1')

      expect(await screen.findByText('Đã thu một phần')).toBeInTheDocument()
      expect(screen.getByText(/Khách còn phải trả 17\.500\.000/)).toBeInTheDocument()
      expect(screen.getByText('FT2612020001')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Ghi phiếu thu' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Hoàn tiền' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Hủy phiếu' })).not.toBeInTheDocument()
    })

    it('thu nốt số còn lại; lưu lại sau lỗi vẫn gửi cùng khóa chống ghi trùng', async () => {
      signInAs('SALE', 3)
      vi.mocked(recordOrderPayment)
        .mockRejectedValueOnce(
          problemError(409, 'PAYMENT_EXCEEDS_BALANCE', {
            detail: 'Số tiền còn phải thu là 7.500.000 đ.',
          }),
        )
        .mockResolvedValueOnce(
          anOrderPayments({
            paid: 27500000,
            remaining: 0,
            status: 'PAID',
            payments: [aPayment(), aPayment({ id: 2, method: 'CASH', amount: 17500000 })],
          }),
        )
      renderApp('/orders/1')

      fireEvent.click(await screen.findByRole('button', { name: 'Ghi phiếu thu' }))
      const dialog = await screen.findByRole('dialog')
      fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu phiếu thu' }))
      expect(await within(dialog).findByText('Vui lòng nhập số tiền')).toBeInTheDocument()

      fireEvent.click(within(dialog).getByRole('button', { name: 'Thu đủ' }))
      expect(within(dialog).getByLabelText(/Số tiền thu/)).toHaveValue('17500000')
      fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu phiếu thu' }))
      expect(
        await within(dialog).findByText('Số tiền còn phải thu là 7.500.000 đ.'),
      ).toBeInTheDocument()

      fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu phiếu thu' }))
      expect(await screen.findByText('Đã thu đủ')).toBeInTheDocument()
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

      const [first, second] = vi.mocked(recordOrderPayment).mock.calls
      expect(first).toEqual([
        1,
        {
          type: 'RECEIPT',
          method: 'CASH',
          amount: 17500000,
          paidAt: null,
          reference: null,
          note: null,
        },
        expect.any(String),
      ])
      expect(second?.[2]).toBe(first?.[2])
      expect(screen.queryByRole('button', { name: 'Ghi phiếu thu' })).not.toBeInTheDocument()
    })

    it('không cho ghi ngày thu ở tương lai', async () => {
      signInAs('SALE', 3)
      renderApp('/orders/1')

      fireEvent.click(await screen.findByRole('button', { name: 'Ghi phiếu thu' }))
      const dialog = await screen.findByRole('dialog')
      fireEvent.change(within(dialog).getByLabelText(/Số tiền thu/), {
        target: { value: '5.000.000' },
      })
      fireEvent.change(within(dialog).getByLabelText(/Thời điểm thu/), {
        target: { value: '2099-01-01T10:00' },
      })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu phiếu thu' }))

      expect(await within(dialog).findByText('Ngày thu không được ở tương lai')).toBeInTheDocument()
      expect(recordOrderPayment).not.toHaveBeenCalled()
    })

    it('quản lý hủy phiếu ghi sai phải ghi lý do; phiếu vẫn hiện kèm lý do', async () => {
      signInAs('MANAGER', 2)
      vi.mocked(voidOrderPayment).mockResolvedValue(
        anOrderPayments({
          paid: 0,
          remaining: 27500000,
          status: 'UNPAID',
          payments: [
            aPayment({
              voided: true,
              voidReason: 'Ghi nhầm đơn',
              voidedAt: '2026-12-03T03:00:00Z',
              voidedByName: 'Quản lý A',
            }),
          ],
        }),
      )
      renderApp('/orders/1')

      fireEvent.click(await screen.findByRole('button', { name: 'Hủy phiếu' }))
      const dialog = await screen.findByRole('dialog')
      fireEvent.click(within(dialog).getByRole('button', { name: 'Hủy phiếu' }))
      expect(await within(dialog).findByText('Vui lòng ghi lý do hủy phiếu')).toBeInTheDocument()
      expect(voidOrderPayment).not.toHaveBeenCalled()

      fireEvent.change(within(dialog).getByLabelText(/Lý do hủy phiếu/), {
        target: { value: 'Ghi nhầm đơn' },
      })
      fireEvent.click(within(dialog).getByRole('button', { name: 'Hủy phiếu' }))

      await waitFor(() => expect(voidOrderPayment).toHaveBeenCalledWith(1, 1, 'Ghi nhầm đơn'))
      expect(await screen.findByText(/Đã hủy: Ghi nhầm đơn/)).toBeInTheDocument()
      expect(screen.getByText('Chưa thu')).toBeInTheDocument()
      await waitFor(() =>
        expect(screen.queryByRole('button', { name: 'Hủy phiếu' })).not.toBeInTheDocument(),
      )
    })

    it('giao đơn chưa thu đủ thì nhắc số còn phải thu', async () => {
      signInAs('SALE', 3)
      renderApp('/orders/1')

      fireEvent.click(await screen.findByRole('button', { name: 'Giao hàng' }))
      const confirm = await screen.findByRole('alertdialog')
      expect(confirm).toHaveTextContent(/Khách còn 17\.500\.000.*chưa thanh toán/)
    })

    it('đơn đã hủy còn giữ tiền khách thì báo cần hoàn', async () => {
      signInAs('SALE', 3)
      vi.mocked(getOrder).mockResolvedValue(anOrder({ status: 'CANCELLED' }))
      vi.mocked(getOrderPayments).mockResolvedValue(
        anOrderPayments({ orderStatus: 'CANCELLED', remaining: 0, status: 'REFUND_DUE' }),
      )
      renderApp('/orders/1')

      expect(await screen.findByText('Cần hoàn tiền')).toBeInTheDocument()
      expect(screen.getByText(/cần hoàn 10\.000\.000/)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Hoàn tiền' })).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Ghi phiếu thu' })).not.toBeInTheDocument()
    })
  })
})
