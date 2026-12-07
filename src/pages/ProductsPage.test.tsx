import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { createProduct, getProduct, searchProducts } from '@/features/products/api'
import { aProduct, aProductSummary, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/products/api')

function fillVariant(dialog: HTMLElement, index: number, sku: string, name: string, price: string) {
  fireEvent.change(within(dialog).getAllByLabelText(/SKU/)[index]!, { target: { value: sku } })
  fireEvent.change(within(dialog).getAllByLabelText(/Tên biến thể/)[index]!, {
    target: { value: name },
  })
  fireEvent.change(within(dialog).getAllByLabelText(/Giá \(VND\)/)[index]!, {
    target: { value: price },
  })
}

describe('ProductsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchProducts).mockResolvedValue(
      pageOf([
        aProductSummary(),
        aProductSummary({
          id: 2,
          name: 'Bàn trà Aki',
          category: 'TABLE',
          variantCount: 1,
          minPrice: 3200000,
          maxPrice: 3200000,
        }),
      ]),
    )
  })

  it('hiện loại, số biến thể và khoảng giá; nhân viên kinh doanh chỉ xem', async () => {
    signInAs('SALE')
    renderApp('/products')

    const row = (await screen.findByRole('link', { name: 'Sofa góc Elba' })).closest('tr')!
    expect(within(row).getByText('Sofa')).toBeInTheDocument()
    expect(within(row).getByText(/11\.000\.000.*12\.500\.000/)).toBeInTheDocument()
    const aki = screen.getByRole('link', { name: 'Bàn trà Aki' }).closest('tr')!
    expect(within(aki).getByText(/^3\.200\.000/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thêm sản phẩm' })).not.toBeInTheDocument()
  })

  it('đọc từ khóa, loại và trang từ URL khi gọi API', async () => {
    signInAs('DESIGNER')
    renderApp('/products?q=elba&category=SOFA&page=2')

    await screen.findByRole('link', { name: 'Sofa góc Elba' })
    expect(searchProducts).toHaveBeenCalledWith(
      expect.objectContaining({ q: 'elba', category: 'SOFA', page: 1 }),
    )
  })

  it('thêm sản phẩm nhiều biến thể rồi mở trang chi tiết', async () => {
    signInAs('MANAGER')
    vi.mocked(createProduct).mockResolvedValue(aProduct({ id: 7 }))
    vi.mocked(getProduct).mockResolvedValue(aProduct({ id: 7 }))
    const { router } = renderApp('/products')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm sản phẩm' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Tên sản phẩm/), {
      target: { value: 'Sofa góc Elba' },
    })
    fillVariant(dialog, 0, 'sf-elba-xam', 'Xám, dài 2m4', '12.500.000')
    expect(within(dialog).getByText(/^12\.500\.000/)).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm biến thể' }))
    fillVariant(dialog, 1, 'SF-ELBA-XAM', 'Kem, dài 2m4', '11000000')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm sản phẩm' }))

    // Trùng SKU ngay trong form: báo ở dòng sau, chưa gọi API
    expect(await within(dialog).findByText('SKU bị trùng với dòng phía trên')).toBeInTheDocument()
    expect(createProduct).not.toHaveBeenCalled()

    fireEvent.change(within(dialog).getAllByLabelText(/SKU/)[1]!, {
      target: { value: 'SF-ELBA-KEM' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm sản phẩm' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/products/7'))
    expect(vi.mocked(createProduct).mock.lastCall?.[0]).toEqual({
      name: 'Sofa góc Elba',
      category: 'SOFA',
      description: null,
      variants: [
        { sku: 'sf-elba-xam', name: 'Xám, dài 2m4', price: 12500000 },
        { sku: 'SF-ELBA-KEM', name: 'Kem, dài 2m4', price: 11000000 },
      ],
    })
  })

  it('gắn lỗi backend vào đúng ô của dòng biến thể', async () => {
    signInAs('ADMIN')
    vi.mocked(createProduct).mockRejectedValue(
      problemError(400, 'VALIDATION_FAILED', {
        errors: [{ field: 'variants[0].price', message: 'phải lớn hơn hoặc bằng 0' }],
      }),
    )
    renderApp('/products')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm sản phẩm' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Tên sản phẩm/), {
      target: { value: 'Kệ sách' },
    })
    fillVariant(dialog, 0, 'KE-01', 'Gỗ sồi', '900000')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm sản phẩm' }))

    expect(await within(dialog).findByText('phải lớn hơn hoặc bằng 0')).toBeInTheDocument()
  })
})
