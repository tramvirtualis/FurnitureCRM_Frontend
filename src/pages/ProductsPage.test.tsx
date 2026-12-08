import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  createProduct,
  getProduct,
  listCategoryAttributes,
  searchProducts,
} from '@/features/products/api'
import { aProduct, aProductSummary, categorySets, pageOf, signInAs } from '@/test/fixtures'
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
    vi.mocked(listCategoryAttributes).mockResolvedValue(categorySets())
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

  it('thêm sản phẩm cho loại có bộ thuộc tính: mỗi dòng báo thiếu thuộc tính bắt buộc', async () => {
    signInAs('MANAGER')
    renderApp('/products')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm sản phẩm' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Tên sản phẩm/), {
      target: { value: 'Sofa góc Elba' },
    })
    expect(await within(dialog).findByLabelText(/Kích thước/)).toBeInTheDocument()
    expect(within(dialog).queryByLabelText(/Tên biến thể/)).not.toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm biến thể' }))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm sản phẩm' }))

    expect(await within(dialog).findAllByText('Vui lòng chọn màu')).toHaveLength(2)
    expect(within(dialog).getAllByText('Vui lòng chọn kích thước')).toHaveLength(2)
    expect(createProduct).not.toHaveBeenCalled()
  })

  it('thêm sản phẩm kèm thông số, loại chưa có bộ thuộc tính thì gõ tên biến thể', async () => {
    signInAs('MANAGER')
    // Không loại nào có bộ thuộc tính
    vi.mocked(listCategoryAttributes).mockResolvedValue(
      categorySets().map((set) => ({ ...set, attributes: [] })),
    )
    vi.mocked(createProduct).mockResolvedValue(aProduct({ id: 7 }))
    vi.mocked(getProduct).mockResolvedValue(aProduct({ id: 7 }))
    const { router } = renderApp('/products')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm sản phẩm' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Tên sản phẩm/), {
      target: { value: 'Sofa góc Elba' },
    })
    fireEvent.change(within(dialog).getByLabelText(/Rộng/), { target: { value: '240' } })
    fireEvent.change(within(dialog).getByLabelText(/Bảo hành/), { target: { value: '24' } })
    await within(dialog).findByLabelText(/Tên biến thể/)
    fillVariant(dialog, 0, 'sf-elba-xam', 'Xám', '12.500.000')
    expect(within(dialog).getByText(/^12\.500\.000/)).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm biến thể' }))
    fillVariant(dialog, 1, 'SF-ELBA-XAM', 'Kem', '11000000')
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
      widthCm: 240,
      depthCm: null,
      heightCm: null,
      material: null,
      warrantyMonths: 24,
      variants: [
        { sku: 'sf-elba-xam', name: 'Xám', price: 12500000, attributeValueIds: [] },
        { sku: 'SF-ELBA-KEM', name: 'Kem', price: 11000000, attributeValueIds: [] },
      ],
    })
  })

  it('gắn lỗi backend vào đúng ô của dòng biến thể', async () => {
    signInAs('ADMIN')
    vi.mocked(listCategoryAttributes).mockResolvedValue(
      categorySets().map((set) => ({ ...set, attributes: [] })),
    )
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

  it('chuyển sang dạng lưới có ảnh và giữ lựa chọn trên URL', async () => {
    signInAs('SALE')
    vi.mocked(searchProducts).mockResolvedValue(
      pageOf([
        aProductSummary({
          imageUrl: '/api/v1/product-images/3f2b8c1e-6a4d-4e7b-9c0a-1d2e3f4a5b6c.jpg',
        }),
      ]),
    )
    const { router } = renderApp('/products')

    const row = (await screen.findByRole('link', { name: 'Sofa góc Elba' })).closest('tr')!
    expect(row.querySelector('img')).toHaveAttribute(
      'src',
      // Có VITE_API_URL đầy đủ thì đường dẫn được ghép thêm origin backend
      expect.stringMatching(
        /\/api\/v1\/product-images\/3f2b8c1e-6a4d-4e7b-9c0a-1d2e3f4a5b6c\.jpg$/,
      ),
    )

    fireEvent.click(screen.getByRole('button', { name: 'Dạng lưới' }))

    const card = await screen.findByRole('link', { name: /Sofa góc Elba.*2 biến thể/ })
    expect(card).toHaveAttribute('href', '/products/1')
    expect(card.querySelector('img')).not.toBeNull()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dạng lưới' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(router.state.location.search).toBe('?view=grid')
  })
})
