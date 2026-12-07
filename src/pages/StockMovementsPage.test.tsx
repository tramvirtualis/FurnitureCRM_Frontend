import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { reverseMovement, searchMovements, searchWarehouses } from '@/features/inventory/api'
import { aMovement, aWarehouse, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/inventory/api')

describe('StockMovementsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchWarehouses).mockResolvedValue(pageOf([aWarehouse()]))
    vi.mocked(searchMovements).mockResolvedValue(
      pageOf([
        aMovement({ id: 103, type: 'TRANSFER_OUT', quantity: -2, onHandAfter: 5, note: null }),
        aMovement({ id: 102, type: 'ISSUE', quantity: -3, onHandAfter: 7, note: 'Trầy mặt' }),
        aMovement(),
      ]),
    )
  })

  it('báo không có quyền khi nhân viên kinh doanh mở thẻ kho', async () => {
    signInAs('SALE')
    renderApp('/inventory/movements')

    expect(await screen.findByText('Bạn không có quyền xem trang này')).toBeInTheDocument()
    expect(searchMovements).not.toHaveBeenCalled()
  })

  it('hiện số thay đổi có dấu và lọc theo kho, biến thể trên URL', async () => {
    signInAs('MANAGER')
    renderApp('/inventory/movements?warehouseId=1&variantId=11')

    expect(await screen.findByText('+10')).toBeInTheDocument()
    expect(screen.getByText('-3')).toBeInTheDocument()
    expect(screen.getByText('Trầy mặt')).toBeInTheDocument()
    expect(searchMovements).toHaveBeenCalledWith(
      expect.objectContaining({ warehouseId: 1, variantId: 11, page: 0 }),
    )
    expect(screen.getByRole('button', { name: /Chỉ biến thể SF-ELBA-XAM/ })).toBeInTheDocument()
    // Phiếu chuyển kho không đảo được
    expect(screen.queryByRole('button', { name: 'Đảo phiếu #103' })).not.toBeInTheDocument()
  })

  it('đảo phiếu sau khi xác nhận và báo lỗi khi phiếu đã được đảo', async () => {
    signInAs('ADMIN')
    vi.mocked(reverseMovement).mockRejectedValue(problemError(409, 'MOVEMENT_ALREADY_REVERSED'))
    renderApp('/inventory/movements')

    fireEvent.click(await screen.findByRole('button', { name: 'Đảo phiếu #102' }))
    const confirm = await screen.findByRole('alertdialog')
    expect(within(confirm).getByText(/xuất kho -3 SF-ELBA-XAM/)).toBeInTheDocument()
    fireEvent.click(within(confirm).getByRole('button', { name: 'Đảo phiếu' }))

    await waitFor(() => expect(reverseMovement).toHaveBeenCalledWith(102, null))
    expect(await screen.findByRole('alert')).toHaveTextContent('Phiếu này đã được đảo trước đó.')
  })
})
