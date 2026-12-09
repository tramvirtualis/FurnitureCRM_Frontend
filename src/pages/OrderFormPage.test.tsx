import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { searchCustomers } from '@/features/customers/api'
import { searchWarehouses } from '@/features/inventory/api'
import { createOrder, getOrder, updateOrder } from '@/features/orders/api'
import { searchProducts } from '@/features/products/api'
import { searchStores } from '@/features/stores/api'
import { aCustomer, anOrder, aStore, aWarehouse, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/customers/api')
vi.mock('@/features/inventory/api')
vi.mock('@/features/orders/api')
vi.mock('@/features/products/api')
vi.mock('@/features/stores/api')

describe('OrderFormPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchCustomers).mockResolvedValue(pageOf([aCustomer({ id: 5 })]))
    vi.mocked(searchWarehouses).mockResolvedValue(
      pageOf([aWarehouse(), aWarehouse({ id: 2, code: 'KHO', name: 'Kho tổng' })]),
    )
    vi.mocked(searchProducts).mockResolvedValue(pageOf([]))
    vi.mocked(searchStores).mockResolvedValue(pageOf([aStore()]))
    vi.mocked(getOrder).mockResolvedValue(anOrder())
  })

  it('tạo đơn: báo thiếu khách, sản phẩm, kho trước khi gọi API; chọn được khách', async () => {
    signInAs('SALE', 3)
    renderApp('/orders/new')

    fireEvent.click(await screen.findByRole('button', { name: 'Tạo đơn nháp' }))
    expect(await screen.findByText('Vui lòng chọn khách hàng')).toBeInTheDocument()
    expect(screen.getByText('Vui lòng chọn sản phẩm')).toBeInTheDocument()
    expect(screen.getByText('Vui lòng chọn kho')).toBeInTheDocument()
    expect(createOrder).not.toHaveBeenCalled()

    const results = await screen.findByRole('list', { name: 'Kết quả tìm khách hàng' })
    fireEvent.click(within(results).getByRole('button', { name: /Nguyễn Thị Lan/ }))
    expect(await screen.findByRole('button', { name: 'Đổi khách' })).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.queryByText('Vui lòng chọn khách hàng')).not.toBeInTheDocument(),
    )
  })

  it('sửa đơn nháp: nạp sẵn dòng hàng, gửi số lượng và giảm giá mới, không gửi giá', async () => {
    signInAs('SALE', 3)
    vi.mocked(updateOrder).mockResolvedValue(anOrder())
    const { router } = renderApp('/orders/1/edit')

    expect(await screen.findByText('Nguyễn Thị Lan')).toBeInTheDocument()
    expect(screen.getByText('Sofa góc Elba · SF-ELBA-XAM · Xám, 2m4')).toBeInTheDocument()
    fireEvent.change(screen.getAllByLabelText(/Số lượng/)[0]!, { target: { value: '3' } })
    fireEvent.change(screen.getByLabelText(/Giảm giá trên đơn/), {
      target: { value: '300.000' },
    })
    expect(screen.getByText(/^300\.000/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/orders/1'))
    expect(vi.mocked(updateOrder).mock.lastCall).toEqual([
      1,
      {
        customerId: 5,
        // Sửa đơn giữ nguyên chi nhánh đang gắn
        storeId: 1,
        discount: 300000,
        note: 'Giao giờ hành chính',
        lines: [
          { variantId: 11, warehouseId: 1, quantity: 3, discount: 500000 },
          { variantId: 21, warehouseId: 2, quantity: 1, discount: 0 },
        ],
      },
    ])
  })

  it('hiện thông báo backend khi giảm giá vượt thành tiền', async () => {
    signInAs('SALE', 3)
    vi.mocked(updateOrder).mockRejectedValue(
      problemError(422, 'INVALID_DISCOUNT', {
        detail: 'Giảm giá của dòng BT-AKI lớn hơn thành tiền của dòng.',
      }),
    )
    renderApp('/orders/1/edit')

    fireEvent.click(await screen.findByRole('button', { name: 'Lưu thay đổi' }))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Giảm giá của dòng BT-AKI lớn hơn thành tiền của dòng.',
    )
  })

  it('chi nhánh đã ngừng hoạt động: hiện lỗi ở ô chi nhánh', async () => {
    signInAs('SALE', 3)
    vi.mocked(updateOrder).mockRejectedValue(problemError(422, 'INVALID_STORE'))
    renderApp('/orders/1/edit')

    expect(await screen.findByLabelText('Chi nhánh bán')).toHaveTextContent('Chi nhánh Hồ Chí Minh')
    fireEvent.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))
    expect(
      await screen.findByText('Chi nhánh không tồn tại hoặc đã ngừng hoạt động.'),
    ).toBeInTheDocument()
  })

  it('không cho sửa đơn đã xác nhận', async () => {
    signInAs('SALE', 3)
    vi.mocked(getOrder).mockResolvedValue(anOrder({ status: 'CONFIRMED' }))
    renderApp('/orders/1/edit')

    expect(await screen.findByText('Chỉ sửa được đơn nháp')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Lưu thay đổi' })).not.toBeInTheDocument()
  })
})
