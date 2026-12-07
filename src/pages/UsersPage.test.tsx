import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { getCurrentUser } from '@/features/auth/api'
import { searchTeams } from '@/features/teams/api'
import { createUser, deactivateUser, searchUsers, updateUser } from '@/features/users/api'
import { aUser, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/users/api')
vi.mock('@/features/teams/api')

const lan = aUser({
  id: 5,
  fullName: 'Nguyễn Thị Lan',
  email: 'lan@mocan.vn',
  teamId: 1,
  teamName: 'Nhóm A',
})
const binh = aUser({ id: 6, fullName: 'Trần Văn Bình', email: 'binh@mocan.vn', active: false })

describe('UsersPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchUsers).mockResolvedValue(pageOf([lan, binh]))
    vi.mocked(searchTeams).mockResolvedValue(pageOf([]))
  })

  it('cho quản trị viên xem danh sách và các nút thao tác', async () => {
    signInAs('ADMIN')
    renderApp('/users')

    expect(await screen.findByText('Nguyễn Thị Lan')).toBeInTheDocument()
    expect(screen.getByText('Nhóm A')).toBeInTheDocument()
    expect(screen.getByText('Đã khóa')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Thêm nhân viên' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Khóa Nguyễn Thị Lan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Mở khóa Trần Văn Bình' })).toBeInTheDocument()
  })

  it('trưởng phòng chỉ xem, không có nút thao tác', async () => {
    signInAs('MANAGER')
    renderApp('/users')

    expect(await screen.findByText('Nguyễn Thị Lan')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thêm nhân viên' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /^Khóa/ })).not.toBeInTheDocument()
  })

  it('báo không có quyền khi nhân viên kinh doanh mở trang', async () => {
    signInAs('SALE')
    renderApp('/users')

    expect(await screen.findByText('Bạn không có quyền xem trang này')).toBeInTheDocument()
    expect(searchUsers).not.toHaveBeenCalled()
  })

  it('đọc bộ lọc từ URL khi gọi API', async () => {
    signInAs('ADMIN')
    renderApp('/users?role=SALE&teamId=1&active=false')

    await screen.findByText('Nguyễn Thị Lan')
    expect(searchUsers).toHaveBeenCalledWith(
      expect.objectContaining({ role: 'SALE', teamId: 1, active: false, page: 0 }),
    )
  })

  it('thêm nhân viên: báo trùng email ở ô email', async () => {
    signInAs('ADMIN')
    vi.mocked(createUser).mockRejectedValue(problemError(409, 'EMAIL_EXISTS'))
    renderApp('/users')
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm nhân viên' }))
    const dialog = await screen.findByRole('dialog')

    fireEvent.change(within(dialog).getByLabelText(/Họ tên/), { target: { value: 'Lê Cúc' } })
    fireEvent.change(within(dialog).getByLabelText(/Email/), {
      target: { value: 'lan@mocan.vn' },
    })
    fireEvent.change(within(dialog).getByLabelText(/Mật khẩu ban đầu/), {
      target: { value: 'ngan' },
    })
    const submit = within(dialog).getByRole('button', { name: 'Thêm nhân viên' })
    fireEvent.click(submit)
    expect(await within(dialog).findByText('Mật khẩu cần ít nhất 8 ký tự')).toBeInTheDocument()

    fireEvent.change(within(dialog).getByLabelText(/Mật khẩu ban đầu/), {
      target: { value: 'MatKhau@2026' },
    })
    fireEvent.click(submit)

    expect(
      await within(dialog).findByText('Email này đã có tài khoản khác dùng.'),
    ).toBeInTheDocument()
    expect(vi.mocked(createUser).mock.lastCall?.[0]).toMatchObject({
      email: 'lan@mocan.vn',
      role: 'SALE',
      teamId: null,
    })
  })

  it('khóa tài khoản sau khi xác nhận và báo lỗi khi là quản trị viên cuối cùng', async () => {
    signInAs('ADMIN')
    vi.mocked(deactivateUser).mockRejectedValue(problemError(409, 'LAST_ADMIN'))
    renderApp('/users')

    fireEvent.click(await screen.findByRole('button', { name: 'Khóa Nguyễn Thị Lan' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Khóa tài khoản' }))

    await waitFor(() => expect(deactivateUser).toHaveBeenCalledWith(5))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Đây là quản trị viên cuối cùng đang hoạt động',
    )
  })

  it('quản trị viên tự sửa tên thì thanh trên cập nhật theo', async () => {
    signInAs('ADMIN')
    const admin = aUser({ id: 1, role: 'ADMIN', fullName: 'Người dùng ADMIN' })
    const renamed = { ...admin, fullName: 'Quản trị Mới' }
    vi.mocked(searchUsers).mockResolvedValue(pageOf([admin]))
    vi.mocked(updateUser).mockResolvedValue(renamed)
    renderApp('/users')

    fireEvent.click(await screen.findByRole('button', { name: 'Sửa Người dùng ADMIN' }))
    const dialog = await screen.findByRole('dialog')
    vi.mocked(getCurrentUser).mockResolvedValue(renamed)
    fireEvent.change(within(dialog).getByLabelText(/Họ tên/), {
      target: { value: 'Quản trị Mới' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi' }))

    expect(await screen.findByRole('link', { name: /Quản trị Mới/ })).toBeInTheDocument()
  })
})
