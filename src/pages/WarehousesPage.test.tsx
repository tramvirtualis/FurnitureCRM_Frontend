import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  activateWarehouse,
  createWarehouse,
  deactivateWarehouse,
  searchWarehouses,
} from '@/features/inventory/api'
import { aWarehouse, pageOf, signInAs, aStore } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'
import { searchStores } from '@/features/stores/api'

vi.mock('@/features/auth/api')
vi.mock('@/features/inventory/api')
vi.mock('@/features/stores/api')

describe('WarehousesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchStores).mockResolvedValue(
      pageOf([aStore(), aStore({ id: 2, code: 'HN', name: 'Chi nhánh Hà Nội' })]),
    )
    vi.mocked(searchWarehouses).mockResolvedValue(
      pageOf([
        aWarehouse(),
        aWarehouse({ id: 2, code: 'Q7', name: 'Showroom Quận 7', address: null, active: false }),
      ]),
    )
  })

  it('trưởng phòng xem danh sách kho nhưng không có nút thao tác', async () => {
    signInAs('MANAGER')
    renderApp('/warehouses')

    expect(await screen.findByText('Showroom Quận 1')).toBeInTheDocument()
    expect(screen.getByText('Ngừng dùng')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thêm kho' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Sửa kho/ })).not.toBeInTheDocument()
  })

  it('thêm kho: báo trùng mã ở ô mã kho', async () => {
    signInAs('ADMIN')
    vi.mocked(createWarehouse).mockRejectedValue(problemError(409, 'WAREHOUSE_CODE_EXISTS'))
    renderApp('/warehouses')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm kho' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Mã kho/), { target: { value: 'q1' } })
    fireEvent.change(within(dialog).getByLabelText(/Tên kho/), {
      target: { value: 'Showroom mới' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm kho' }))

    expect(await within(dialog).findByText('Đã có kho dùng mã này.')).toBeInTheDocument()
    expect(vi.mocked(createWarehouse).mock.lastCall?.[0]).toEqual({
      code: 'q1',
      name: 'Showroom mới',
      address: null,
      storeId: null,
    })
  })

  it('báo lỗi khi ngừng dùng kho còn hàng; dùng lại kho đã ngừng không cần xác nhận', async () => {
    signInAs('ADMIN')
    vi.mocked(deactivateWarehouse).mockRejectedValue(problemError(409, 'WAREHOUSE_NOT_EMPTY'))
    vi.mocked(activateWarehouse).mockResolvedValue(aWarehouse({ id: 2, active: true }))
    renderApp('/warehouses')

    fireEvent.click(await screen.findByRole('button', { name: 'Ngừng dùng kho Showroom Quận 1' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Ngừng dùng' }))

    await waitFor(() => expect(deactivateWarehouse).toHaveBeenCalledWith(1))
    expect(await screen.findByRole('alert')).toHaveTextContent('Kho còn hàng')

    fireEvent.click(screen.getByRole('button', { name: 'Dùng lại kho Showroom Quận 7' }))
    await waitFor(() => expect(activateWarehouse).toHaveBeenCalledWith(2))
  })
})
