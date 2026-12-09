import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import type { Team } from '@/features/teams'
import { searchStores } from '@/features/stores/api'
import { createTeam, deleteTeam, searchTeams } from '@/features/teams/api'
import { searchUsers } from '@/features/users/api'
import { aStore, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/teams/api')
vi.mock('@/features/users/api')
vi.mock('@/features/stores/api')

const teamA: Team = {
  id: 1,
  name: 'Nhóm Quận 1',
  managerId: 2,
  managerName: 'Trưởng nhóm A',
  storeId: 1,
  storeName: 'Chi nhánh Hồ Chí Minh',
  memberCount: 4,
  createdAt: '2026-12-01T03:00:00Z',
}

describe('TeamsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchTeams).mockResolvedValue(pageOf([teamA]))
    vi.mocked(searchUsers).mockResolvedValue(pageOf([]))
    vi.mocked(searchStores).mockResolvedValue(pageOf([aStore()]))
  })

  it('hiển thị nhóm, chi nhánh, trưởng nhóm và số thành viên có link sang danh sách nhân viên', async () => {
    signInAs('ADMIN')
    renderApp('/teams')

    expect(await screen.findByText('Nhóm Quận 1')).toBeInTheDocument()
    expect(screen.getByText('Chi nhánh Hồ Chí Minh')).toBeInTheDocument()
    expect(screen.getByText('Trưởng nhóm A')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '4' })).toHaveAttribute('href', '/users?teamId=1')
  })

  it('trưởng phòng xem được nhưng không có nút thêm, sửa, xóa', async () => {
    signInAs('MANAGER')
    renderApp('/teams')

    expect(await screen.findByText('Nhóm Quận 1')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thêm nhóm' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Xóa nhóm/ })).not.toBeInTheDocument()
  })

  it('thêm nhóm: công ty chỉ có một chi nhánh thì chọn sẵn; báo trùng tên ở ô tên nhóm', async () => {
    signInAs('ADMIN')
    vi.mocked(createTeam).mockRejectedValue(problemError(409, 'TEAM_NAME_EXISTS'))
    renderApp('/teams')
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm nhóm' }))
    const dialog = await screen.findByRole('dialog')

    // Chờ chi nhánh duy nhất được chọn sẵn
    await waitFor(() =>
      expect(within(dialog).getByLabelText(/Chi nhánh/)).toHaveTextContent('Chi nhánh Hồ Chí Minh'),
    )
    fireEvent.change(within(dialog).getByLabelText(/Tên nhóm/), {
      target: { value: 'nhóm quận 1' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm nhóm' }))

    expect(await within(dialog).findByText('Đã có nhóm trùng tên.')).toBeInTheDocument()
    expect(vi.mocked(createTeam).mock.lastCall?.[0]).toEqual({
      name: 'nhóm quận 1',
      managerId: null,
      storeId: 1,
    })
  })

  it('thêm nhóm: nhiều chi nhánh thì bắt chọn chi nhánh', async () => {
    signInAs('ADMIN')
    vi.mocked(searchStores).mockResolvedValue(
      pageOf([aStore(), aStore({ id: 2, code: 'HN', name: 'Chi nhánh Hà Nội' })]),
    )
    renderApp('/teams')
    fireEvent.click(await screen.findByRole('button', { name: 'Thêm nhóm' }))
    const dialog = await screen.findByRole('dialog')

    fireEvent.change(within(dialog).getByLabelText(/Tên nhóm/), {
      target: { value: 'Nhóm Hà Nội' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm nhóm' }))

    expect(await within(dialog).findByText('Vui lòng chọn chi nhánh')).toBeInTheDocument()
    expect(createTeam).not.toHaveBeenCalled()
  })

  it('báo lỗi khi xóa nhóm còn thành viên', async () => {
    signInAs('ADMIN')
    vi.mocked(deleteTeam).mockRejectedValue(problemError(409, 'TEAM_NOT_EMPTY'))
    renderApp('/teams')

    fireEvent.click(await screen.findByRole('button', { name: 'Xóa nhóm Nhóm Quận 1' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Xóa nhóm' }))

    await waitFor(() => expect(deleteTeam).toHaveBeenCalled())
    expect(await screen.findByRole('alert')).toHaveTextContent('Nhóm còn thành viên')
  })
})
