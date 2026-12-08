import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  adjustStock,
  issueStock,
  receiveStock,
  searchInventories,
  searchWarehouses,
} from '@/features/inventory/api'
import { getProduct, searchProducts } from '@/features/products/api'
import {
  aMovement,
  anInventoryItem,
  aProduct,
  aProductSummary,
  aVariant,
  aWarehouse,
  pageOf,
  signInAs,
} from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/inventory/api')
vi.mock('@/features/products/api')

const ROW_LABEL = 'SF-ELBA-XAM tại Showroom Quận 1'

describe('InventoryPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchInventories).mockResolvedValue(pageOf([anInventoryItem()]))
    vi.mocked(searchWarehouses).mockResolvedValue(pageOf([aWarehouse()]))
  })

  it('nhân viên kinh doanh xem số có thể bán nhưng không có nút ghi phiếu', async () => {
    signInAs('SALE')
    renderApp('/inventory?warehouseId=1&q=elba')

    const row = (await screen.findByRole('link', { name: 'Sofa góc Elba' })).closest('tr')!
    expect(within(row).getByText('7')).toBeInTheDocument()
    expect(within(row).getByText('5')).toBeInTheDocument()
    expect(searchInventories).toHaveBeenCalledWith(
      expect.objectContaining({ warehouseId: 1, q: 'elba', page: 0 }),
    )
    expect(screen.queryByRole('button', { name: 'Nhập kho' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: `Xuất kho ${ROW_LABEL}` })).not.toBeInTheDocument()
  })

  it('xuất kho từ một dòng: bắt ghi lý do và báo không đủ hàng ở ô số lượng', async () => {
    signInAs('MANAGER')
    vi.mocked(issueStock).mockRejectedValue(problemError(409, 'INVENTORY_INSUFFICIENT'))
    renderApp('/inventory')

    fireEvent.click(await screen.findByRole('button', { name: `Xuất kho ${ROW_LABEL}` }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Có thể bán: 5')).toBeInTheDocument()
    fireEvent.change(within(dialog).getByLabelText(/Số lượng/), { target: { value: '6' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Xuất kho' }))

    expect(await within(dialog).findByText('Vui lòng ghi lý do')).toBeInTheDocument()
    expect(issueStock).not.toHaveBeenCalled()

    fireEvent.change(within(dialog).getByLabelText(/Lý do/), {
      target: { value: 'Trầy mặt, trả nhà cung cấp' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Xuất kho' }))

    expect(await within(dialog).findByText(/Không đủ hàng có thể bán/)).toBeInTheDocument()
    expect(vi.mocked(issueStock).mock.lastCall?.[0]).toEqual({
      warehouseId: 1,
      variantId: 11,
      quantity: 6,
      note: 'Trầy mặt, trả nhà cung cấp',
    })
  })

  it('kiểm kê từ một dòng gửi số đếm được', async () => {
    signInAs('ADMIN')
    vi.mocked(adjustStock).mockResolvedValue(aMovement({ type: 'ADJUSTMENT', quantity: -1 }))
    renderApp('/inventory')

    fireEvent.click(await screen.findByRole('button', { name: `Kiểm kê ${ROW_LABEL}` }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Số đếm được/), { target: { value: '6' } })
    fireEvent.change(within(dialog).getByLabelText(/Lý do/), {
      target: { value: 'Kiểm kê cuối tháng' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu kiểm kê' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(vi.mocked(adjustStock).mock.lastCall?.[0]).toEqual({
      warehouseId: 1,
      variantId: 11,
      countedQuantity: 6,
      note: 'Kiểm kê cuối tháng',
    })
  })

  it('nhập kho mới: tìm sản phẩm, tự chọn biến thể duy nhất, bắt chọn kho', async () => {
    signInAs('MANAGER')
    vi.mocked(searchProducts).mockResolvedValue(
      pageOf([aProductSummary({ id: 2, name: 'Bàn trà Aki', category: 'TABLE' })]),
    )
    vi.mocked(getProduct).mockResolvedValue(
      aProduct({
        id: 2,
        name: 'Bàn trà Aki',
        variants: [aVariant({ id: 21, sku: 'BT-AKI', name: 'Gỗ sồi, 80cm', options: [] })],
      }),
    )
    renderApp('/inventory')

    fireEvent.click(await screen.findByRole('button', { name: 'Nhập kho' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(await within(dialog).findByRole('button', { name: /Bàn trà Aki/ }))
    await waitFor(() =>
      expect(within(dialog).getByRole('combobox', { name: 'Biến thể' })).toHaveTextContent(
        'BT-AKI · Gỗ sồi, 80cm',
      ),
    )

    fireEvent.change(within(dialog).getByLabelText(/Số lượng/), { target: { value: '4' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Nhập kho' }))

    expect(await within(dialog).findByText('Vui lòng chọn kho')).toBeInTheDocument()
    expect(receiveStock).not.toHaveBeenCalled()
  })
})
