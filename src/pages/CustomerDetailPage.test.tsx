import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  deleteCustomer,
  getCustomer,
  searchCustomers,
  updateCustomer,
} from '@/features/customers/api'
import { aCustomer, pageOf, signInAs, aStore } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'
import { searchStores } from '@/features/stores/api'

vi.mock('@/features/auth/api')
vi.mock('@/features/customers/api')
// Trang tạo đơn mở từ nút "Tạo đơn" không cần dữ liệu thật
vi.mock('@/features/inventory/api')
vi.mock('@/features/orders/api')
vi.mock('@/features/products/api')
vi.mock('@/features/stores/api')

describe('CustomerDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchStores).mockResolvedValue(
      pageOf([aStore(), aStore({ id: 2, code: 'HN', name: 'Chi nhánh Hà Nội' })]),
    )
    vi.mocked(getCustomer).mockResolvedValue(aCustomer())
    vi.mocked(searchCustomers).mockResolvedValue(pageOf([]))
  })

  it('hiển thị thông tin khách và ẩn nút Xóa với sale', async () => {
    signInAs('SALE', 3)
    renderApp('/customers/1')

    expect(await screen.findByRole('heading', { name: /Nguyễn Thị Lan/ })).toBeInTheDocument()
    expect(screen.getByText('12 Nguyễn Huệ, Quận 1')).toBeInTheDocument()
    expect(screen.getByText('Sale A1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sửa' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Xóa' })).not.toBeInTheDocument()
  })

  it('cho quản lý xóa khách sau khi xác nhận rồi về danh sách', async () => {
    signInAs('MANAGER', 2)
    vi.mocked(deleteCustomer).mockResolvedValue()
    const { router } = renderApp('/customers/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Xóa' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Xóa khách hàng' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/customers'))
    expect(deleteCustomer).toHaveBeenCalledWith(1, expect.anything())
  })

  it('sửa khách và giữ nguyên người phụ trách', async () => {
    signInAs('SALE', 3)
    vi.mocked(updateCustomer).mockResolvedValue(aCustomer({ fullName: 'Nguyễn Thị Lan Anh' }))
    renderApp('/customers/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Sửa' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Họ tên/), {
      target: { value: 'Nguyễn Thị Lan Anh' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi' }))

    expect(await screen.findByRole('heading', { name: /Nguyễn Thị Lan Anh/ })).toBeInTheDocument()
    expect(updateCustomer).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ fullName: 'Nguyễn Thị Lan Anh', ownerId: 3 }),
    )
  })

  it('báo không tìm thấy khi khách không tồn tại hoặc ngoài phạm vi', async () => {
    signInAs('SALE', 3)
    vi.mocked(getCustomer).mockRejectedValue(problemError(404, 'CUSTOMER_NOT_FOUND'))
    renderApp('/customers/99')

    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy khách hàng' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Về danh sách khách hàng' })).toBeInTheDocument()
  })

  describe('hồ sơ khách', () => {
    it('đếm mục đã có, mục còn thiếu lên trước; bấm Thêm mở form ở đúng ô', async () => {
      signInAs('SALE', 3)
      vi.mocked(getCustomer).mockResolvedValue(aCustomer({ email: null, address: null }))
      renderApp('/customers/1')

      const profile = await screen.findByRole('region', { name: 'Hồ sơ khách' })
      expect(within(profile).getByText('4/6 mục')).toBeInTheDocument()
      expect(within(profile).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '67')
      expect(within(profile).getByText(/Còn/)).toHaveTextContent('Còn 2 mục nữa là đầy đủ.')
      // Chỉ mục còn thiếu mới có nút thêm
      expect(
        within(profile)
          .getAllByRole('button')
          .map((button) => button.getAttribute('aria-label')),
      ).toEqual(['Thêm email', 'Thêm địa chỉ giao hàng'])

      fireEvent.click(within(profile).getByRole('button', { name: 'Thêm địa chỉ giao hàng' }))
      const dialog = await screen.findByRole('dialog')
      await waitFor(() => expect(within(dialog).getByLabelText(/Địa chỉ/)).toHaveFocus())
    })

    it('hồ sơ đủ thì báo đã đầy đủ, không còn nút thêm', async () => {
      signInAs('SALE', 3)
      renderApp('/customers/1')

      const profile = await screen.findByRole('region', { name: 'Hồ sơ khách' })
      expect(within(profile).getByText('Hồ sơ đã đầy đủ')).toBeInTheDocument()
      expect(within(profile).queryByRole('button')).not.toBeInTheDocument()
    })

    it('số điện thoại đúng định dạng thì hiện dấu hợp lệ sau khi rời ô', async () => {
      signInAs('SALE', 3)
      renderApp('/customers/1')

      fireEvent.click(await screen.findByRole('button', { name: 'Sửa' }))
      const dialog = await screen.findByRole('dialog')
      const phone = within(dialog).getByLabelText(/Số điện thoại/)
      fireEvent.change(phone, { target: { value: '0987 654 321' } })
      expect(within(dialog).queryByText('Hợp lệ')).not.toBeInTheDocument()
      fireEvent.blur(phone)
      expect(await within(dialog).findAllByText('Hợp lệ')).not.toHaveLength(0)
    })
  })

  it('tạo đơn từ trang khách thì khách được chọn sẵn', async () => {
    signInAs('SALE', 3)
    const { router } = renderApp('/customers/1')

    fireEvent.click(await screen.findByRole('link', { name: 'Tạo đơn' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/orders/new'))
    expect(await screen.findByText('Nguyễn Thị Lan')).toBeInTheDocument()
  })
})
