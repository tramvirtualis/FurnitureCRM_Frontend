import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { activateStore, createStore, deactivateStore, searchStores } from '@/features/stores/api'
import { aStore, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/stores/api')

describe('StoresPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchStores).mockResolvedValue(
      pageOf([
        aStore(),
        aStore({
          id: 2,
          code: 'HN',
          name: 'Chi nhánh Hà Nội',
          address: null,
          phone: null,
          active: false,
        }),
      ]),
    )
  })

  it('trưởng phòng xem danh sách chi nhánh nhưng không có nút thao tác', async () => {
    signInAs('MANAGER')
    renderApp('/stores')

    expect(await screen.findByText('Chi nhánh Hồ Chí Minh')).toBeInTheDocument()
    expect(screen.getByText('028 3822 1234')).toBeInTheDocument()
    expect(screen.getByText('Ngừng hoạt động')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thêm chi nhánh' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Sửa chi nhánh/ })).not.toBeInTheDocument()
  })

  it('thêm chi nhánh: kiểm số điện thoại trước khi gửi, báo trùng mã ở ô mã', async () => {
    signInAs('ADMIN')
    vi.mocked(createStore).mockRejectedValue(problemError(409, 'STORE_CODE_EXISTS'))
    renderApp('/stores')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm chi nhánh' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Mã/), { target: { value: 'hcm' } })
    fireEvent.change(within(dialog).getByLabelText(/Tên chi nhánh/), {
      target: { value: 'Showroom Quận 7' },
    })
    fireEvent.change(within(dialog).getByLabelText(/Số điện thoại/), {
      target: { value: 'gọi Zalo' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm chi nhánh' }))
    expect(
      await within(dialog).findByText('Chỉ gồm số, khoảng trắng, dấu chấm và gạch ngang'),
    ).toBeInTheDocument()
    expect(createStore).not.toHaveBeenCalled()

    fireEvent.change(within(dialog).getByLabelText(/Số điện thoại/), {
      target: { value: '028 3456 7890' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm chi nhánh' }))

    expect(await within(dialog).findByText('Đã có chi nhánh dùng mã này.')).toBeInTheDocument()
    expect(vi.mocked(createStore).mock.lastCall?.[0]).toEqual({
      code: 'hcm',
      name: 'Showroom Quận 7',
      address: null,
      phone: '028 3456 7890',
      openingHours: null,
    })
  })

  it('ngừng hoạt động phải xác nhận; mở lại thì không cần', async () => {
    signInAs('ADMIN')
    vi.mocked(deactivateStore).mockResolvedValue(aStore({ active: false }))
    vi.mocked(activateStore).mockResolvedValue(aStore({ id: 2, active: true }))
    renderApp('/stores')

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Ngừng hoạt động chi nhánh Chi nhánh Hồ Chí Minh',
      }),
    )
    const confirm = await screen.findByRole('alertdialog')
    expect(confirm).toHaveTextContent('không chọn chi nhánh này cho cái mới được nữa')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Ngừng hoạt động' }))
    await waitFor(() => expect(deactivateStore).toHaveBeenCalledWith(1))

    fireEvent.click(screen.getByRole('button', { name: 'Mở lại chi nhánh Chi nhánh Hà Nội' }))
    await waitFor(() => expect(activateStore).toHaveBeenCalledWith(2))
  })
})
