import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  deleteCustomer,
  getCustomer,
  searchCustomers,
  updateCustomer,
} from '@/features/customers/api'
import { aCustomer, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/customers/api')

describe('CustomerDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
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
})
