import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { createCustomer, getCustomer, searchCustomers } from '@/features/customers/api'
import { searchUsers } from '@/features/users/api'
import { aCustomer, aUser, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/customers/api')
vi.mock('@/features/users/api')

describe('CustomersPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    signInAs('SALE', 3)
  })

  it('hiển thị danh sách khách từ API', async () => {
    vi.mocked(searchCustomers).mockResolvedValue(
      pageOf([
        aCustomer(),
        aCustomer({
          id: 2,
          fullName: 'Trần Văn Bình',
          source: 'SHOWROOM',
          ownerId: null,
          ownerName: null,
        }),
      ]),
    )
    renderApp('/customers')

    const link = await screen.findByRole('link', { name: 'Nguyễn Thị Lan' })
    expect(link).toHaveAttribute('href', '/customers/1')
    expect(screen.getByText('Facebook')).toBeInTheDocument()
    const table = screen.getByRole('table')
    expect(within(table).getAllByText('Tiềm năng')).toHaveLength(2)
    // Thanh phân bổ: mỗi trạng thái một nút lọc kèm số đếm (cùng kết quả mẫu cho mọi trạng thái)
    const filters = await screen.findByRole('list', { name: 'Lọc theo trạng thái' })
    expect(within(filters).getByRole('button', { name: /Tiềm năng\s*2/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByText('Sale A1')).toBeInTheDocument()
    expect(screen.getByText('Chưa chia')).toBeInTheDocument()
  })

  it('đọc bộ lọc và trang từ URL khi gọi API', async () => {
    vi.mocked(searchCustomers).mockResolvedValue(pageOf([aCustomer()]))
    renderApp('/customers?source=FACEBOOK&status=LEAD&page=3')

    await screen.findByRole('link', { name: 'Nguyễn Thị Lan' })
    expect(searchCustomers).toHaveBeenCalledWith(
      expect.objectContaining({ source: 'FACEBOOK', status: 'LEAD', page: 2, size: 20 }),
    )
  })

  it('tìm kiếm sau khi ngừng gõ và quay về trang đầu', async () => {
    vi.mocked(searchCustomers).mockResolvedValue(pageOf([aCustomer()]))
    const { router } = renderApp('/customers?page=2')
    await screen.findByRole('link', { name: 'Nguyễn Thị Lan' })

    fireEvent.change(screen.getByRole('searchbox', { name: 'Tìm khách hàng' }), {
      target: { value: 'lan' },
    })

    await waitFor(() =>
      expect(searchCustomers).toHaveBeenLastCalledWith(
        expect.objectContaining({ q: 'lan', page: 0 }),
      ),
    )
    expect(router.state.location.search).toBe('?q=lan')
  })

  it('chuyển trang bằng nút Sau', async () => {
    vi.mocked(searchCustomers).mockResolvedValue(
      pageOf([aCustomer()], { totalElements: 45, totalPages: 3 }),
    )
    const { router } = renderApp('/customers')
    await screen.findByText(/Trang 1 \/ 3/)

    fireEvent.click(screen.getByRole('button', { name: 'Sau' }))

    await waitFor(() =>
      expect(searchCustomers).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1 })),
    )
    expect(router.state.location.search).toBe('?page=2')
  })

  it('báo không có kết quả và cho xóa bộ lọc', async () => {
    vi.mocked(searchCustomers).mockResolvedValue(pageOf([]))
    const { router } = renderApp('/customers?q=khong-co&source=TIKTOK')

    expect(await screen.findByText('Không có khách hàng phù hợp')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Xóa bộ lọc' }))

    await waitFor(() => expect(router.state.location.search).toBe(''))
  })

  it('báo lỗi khi không tải được và cho thử lại', async () => {
    vi.mocked(searchCustomers)
      .mockRejectedValueOnce(problemError(500, 'INTERNAL_ERROR'))
      .mockResolvedValue(pageOf([aCustomer()]))
    renderApp('/customers')

    expect(await screen.findByText('Không tải được danh sách khách hàng.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }))

    expect(await screen.findByRole('link', { name: 'Nguyễn Thị Lan' })).toBeInTheDocument()
  })

  it('chỉ quản trị viên, trưởng phòng mới có ô chọn người phụ trách', async () => {
    vi.mocked(searchCustomers).mockResolvedValue(pageOf([]))
    vi.mocked(searchUsers).mockResolvedValue(pageOf([aUser({ id: 7, fullName: 'Sale B' })]))
    renderApp('/customers')
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm khách hàng' }))
    expect(within(await screen.findByRole('dialog')).queryByText('Người phụ trách')).toBeNull()
    expect(searchUsers).not.toHaveBeenCalled()
  })

  it('quản trị viên thấy ô chọn người phụ trách lấy từ danh sách nhân viên', async () => {
    signInAs('ADMIN')
    vi.mocked(searchCustomers).mockResolvedValue(pageOf([]))
    vi.mocked(searchUsers).mockResolvedValue(pageOf([aUser({ id: 7, fullName: 'Sale B' })]))
    renderApp('/customers')
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm khách hàng' }))
    const dialog = await screen.findByRole('dialog')

    expect(within(dialog).getByText('Người phụ trách')).toBeInTheDocument()
    await waitFor(() =>
      expect(searchUsers).toHaveBeenCalledWith(expect.objectContaining({ active: true })),
    )
  })

  it('thêm khách: kiểm tra form, báo trùng số, lưu xong mở trang chi tiết', async () => {
    vi.mocked(searchCustomers).mockResolvedValue(pageOf([]))
    renderApp('/customers')
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm khách hàng' }))
    const dialog = await screen.findByRole('dialog')
    const submit = within(dialog).getByRole('button', { name: 'Thêm khách hàng' })

    fireEvent.click(submit)
    expect(await within(dialog).findByText('Vui lòng nhập họ tên')).toBeInTheDocument()
    expect(createCustomer).not.toHaveBeenCalled()

    fireEvent.change(within(dialog).getByLabelText(/Họ tên/), {
      target: { value: 'Lê Thị Cúc' },
    })
    fireEvent.change(within(dialog).getByLabelText(/Số điện thoại/), {
      target: { value: '0912 345 678' },
    })
    vi.mocked(createCustomer).mockRejectedValueOnce(problemError(409, 'CUSTOMER_PHONE_EXISTS'))
    fireEvent.click(submit)
    expect(
      await within(dialog).findByText('Số điện thoại này đã có khách hàng khác dùng.'),
    ).toBeInTheDocument()

    const saved = aCustomer({ id: 5, fullName: 'Lê Thị Cúc' })
    vi.mocked(createCustomer).mockResolvedValueOnce(saved)
    vi.mocked(getCustomer).mockResolvedValue(saved)
    fireEvent.click(submit)

    expect(await screen.findByRole('heading', { name: /Lê Thị Cúc/ })).toBeInTheDocument()
    expect(vi.mocked(createCustomer).mock.lastCall?.[0]).toMatchObject({
      fullName: 'Lê Thị Cúc',
      phone: '0912 345 678',
      ownerId: null,
    })
  })
})
