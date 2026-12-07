import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  addVariant,
  deleteProduct,
  deleteVariant,
  getProduct,
  searchProducts,
  updateVariant,
} from '@/features/products/api'
import { aProduct, aVariant, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/products/api')

describe('ProductDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getProduct).mockResolvedValue(aProduct())
    vi.mocked(searchProducts).mockResolvedValue(pageOf([]))
  })

  it('hiện mô tả và các biến thể; nhân viên thiết kế không có nút sửa', async () => {
    signInAs('DESIGNER')
    renderApp('/products/1')

    expect(await screen.findByRole('heading', { name: /Sofa góc Elba/ })).toBeInTheDocument()
    expect(screen.getByText('Khung gỗ sồi, đệm mút D40')).toBeInTheDocument()
    expect(screen.getByText('SF-ELBA-KEM')).toBeInTheDocument()
    expect(screen.getByText(/^12\.500\.000/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sửa' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thêm biến thể' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Xóa biến thể/ })).not.toBeInTheDocument()
  })

  it('thêm biến thể: báo trùng SKU ở ô SKU', async () => {
    signInAs('MANAGER')
    vi.mocked(addVariant).mockRejectedValue(problemError(409, 'PRODUCT_SKU_EXISTS'))
    renderApp('/products/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm biến thể' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/SKU/), { target: { value: 'SF-ELBA-XAM' } })
    fireEvent.change(within(dialog).getByLabelText(/Tên biến thể/), {
      target: { value: 'Xám đậm' },
    })
    fireEvent.change(within(dialog).getByLabelText(/Giá/), { target: { value: '13 000 000' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm biến thể' }))

    expect(
      await within(dialog).findByText('SKU này đã được dùng cho biến thể khác.'),
    ).toBeInTheDocument()
    expect(addVariant).toHaveBeenCalledWith(1, {
      sku: 'SF-ELBA-XAM',
      name: 'Xám đậm',
      price: 13000000,
    })
  })

  it('sửa giá biến thể rồi tải lại sản phẩm', async () => {
    signInAs('ADMIN')
    vi.mocked(updateVariant).mockResolvedValue(aVariant({ price: 12900000 }))
    renderApp('/products/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Sửa biến thể SF-ELBA-XAM' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByLabelText(/Giá/)).toHaveValue('12500000')
    vi.mocked(getProduct).mockResolvedValue(aProduct({ variants: [aVariant({ price: 12900000 })] }))
    fireEvent.change(within(dialog).getByLabelText(/Giá/), { target: { value: '12900000' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi' }))

    // Ô giá trong hộp thoại cũng hiện số đã định dạng, nên đợi hộp thoại đóng rồi mới tìm trong bảng
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('cell', { name: /^12\.900\.000/ })).toBeInTheDocument()
    expect(updateVariant).toHaveBeenCalledWith(1, 11, {
      sku: 'SF-ELBA-XAM',
      name: 'Xám, dài 2m4',
      price: 12900000,
    })
  })

  it('báo lỗi khi xóa biến thể cuối cùng', async () => {
    signInAs('MANAGER')
    vi.mocked(deleteVariant).mockRejectedValue(problemError(409, 'PRODUCT_LAST_VARIANT'))
    renderApp('/products/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Xóa biến thể SF-ELBA-KEM' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Xóa biến thể' }))

    await waitFor(() => expect(deleteVariant).toHaveBeenCalledWith(1, 12))
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Sản phẩm phải còn ít nhất một biến thể',
    )
  })

  it('xóa sản phẩm sau khi xác nhận rồi về danh mục', async () => {
    signInAs('ADMIN')
    vi.mocked(deleteProduct).mockResolvedValue()
    const { router } = renderApp('/products/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Xóa' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Xóa sản phẩm' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/products'))
    expect(deleteProduct).toHaveBeenCalledWith(1, expect.anything())
  })

  it('báo không tìm thấy khi sản phẩm đã bị xóa', async () => {
    signInAs('SALE')
    vi.mocked(getProduct).mockRejectedValue(problemError(404, 'PRODUCT_NOT_FOUND'))
    renderApp('/products/99')

    expect(
      await screen.findByRole('heading', { name: 'Không tìm thấy sản phẩm' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Về danh mục sản phẩm' })).toBeInTheDocument()
  })
})
