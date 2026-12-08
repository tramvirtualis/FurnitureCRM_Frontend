import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  addVariant,
  deleteProduct,
  deleteVariant,
  getProduct,
  listCategoryAttributes,
  removeProductImage,
  searchProducts,
  updateProduct,
  updateVariant,
  uploadProductImage,
} from '@/features/products/api'
import { aProduct, aVariant, categorySets, pageOf, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/products/api')

describe('ProductDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getProduct).mockResolvedValue(aProduct())
    vi.mocked(searchProducts).mockResolvedValue(pageOf([]))
    vi.mocked(listCategoryAttributes).mockResolvedValue(categorySets())
  })

  it('hiện mô tả, thông số và các biến thể; nhân viên thiết kế không có nút sửa', async () => {
    signInAs('DESIGNER')
    renderApp('/products/1')

    expect(await screen.findByRole('heading', { name: /Sofa góc Elba/ })).toBeInTheDocument()
    expect(screen.getByText('Khung gỗ sồi, đệm mút D40')).toBeInTheDocument()
    expect(screen.getByText('240 × 160 × 85 cm')).toBeInTheDocument()
    expect(screen.getByText('24 tháng')).toBeInTheDocument()
    expect(screen.getByText('SF-ELBA-KEM')).toBeInTheDocument()
    expect(screen.getByText('Kem, 2m4')).toBeInTheDocument()
    expect(screen.getByText(/^12\.500\.000/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sửa' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thêm biến thể' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Xóa biến thể/ })).not.toBeInTheDocument()
  })

  it('thêm biến thể cho loại có bộ thuộc tính: báo thiếu thuộc tính bắt buộc, không có ô tên', async () => {
    signInAs('MANAGER')
    renderApp('/products/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm biến thể' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByLabelText(/Màu/)).toBeInTheDocument()
    expect(within(dialog).getByLabelText(/Chất liệu bọc/)).toBeInTheDocument()
    expect(within(dialog).queryByLabelText(/Tên biến thể/)).not.toBeInTheDocument()
    fireEvent.change(within(dialog).getByLabelText(/SKU/), { target: { value: 'SF-ELBA-BE' } })
    fireEvent.change(within(dialog).getByLabelText(/Giá/), { target: { value: '12500000' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm biến thể' }))

    expect(await within(dialog).findByText('Vui lòng chọn màu')).toBeInTheDocument()
    expect(within(dialog).getByText('Vui lòng chọn kích thước')).toBeInTheDocument()
    expect(addVariant).not.toHaveBeenCalled()
  })

  it('loại chưa có bộ thuộc tính: gõ tên tự do; báo trùng SKU ở ô SKU', async () => {
    signInAs('MANAGER')
    vi.mocked(getProduct).mockResolvedValue(
      aProduct({
        category: 'OTHER',
        variants: [aVariant({ name: 'Vuông 45cm', options: [] })],
      }),
    )
    vi.mocked(addVariant).mockRejectedValue(problemError(409, 'PRODUCT_SKU_EXISTS'))
    renderApp('/products/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm biến thể' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/SKU/), { target: { value: 'SF-ELBA-XAM' } })
    fireEvent.change(await within(dialog).findByLabelText(/Tên biến thể/), {
      target: { value: 'Tròn 50cm' },
    })
    fireEvent.change(within(dialog).getByLabelText(/Giá/), { target: { value: '13 000 000' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm biến thể' }))

    expect(
      await within(dialog).findByText('SKU này đã được dùng cho biến thể khác.'),
    ).toBeInTheDocument()
    expect(addVariant).toHaveBeenCalledWith(1, {
      sku: 'SF-ELBA-XAM',
      name: 'Tròn 50cm',
      price: 13000000,
      attributeValueIds: [],
    })
  })

  it('sửa giá biến thể: giữ giá trị thuộc tính đang có, không gửi tên', async () => {
    signInAs('ADMIN')
    vi.mocked(updateVariant).mockResolvedValue(aVariant({ price: 12900000 }))
    renderApp('/products/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Sửa biến thể SF-ELBA-XAM' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByLabelText(/Giá/)).toHaveValue('12500000')
    expect(within(dialog).getByText('Xám, 2m4')).toBeInTheDocument()
    vi.mocked(getProduct).mockResolvedValue(aProduct({ variants: [aVariant({ price: 12900000 })] }))
    fireEvent.change(within(dialog).getByLabelText(/Giá/), { target: { value: '12900000' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi' }))

    // Ô giá trong hộp thoại cũng hiện số đã định dạng, nên đợi hộp thoại đóng rồi mới tìm trong bảng
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(await screen.findByRole('cell', { name: /^12\.900\.000/ })).toBeInTheDocument()
    expect(updateVariant).toHaveBeenCalledWith(1, 11, {
      sku: 'SF-ELBA-XAM',
      name: null,
      price: 12900000,
      attributeValueIds: [101, 201],
    })
  })

  it('sửa thông số; đổi loại không khớp bộ thuộc tính thì hiện thông báo backend', async () => {
    signInAs('ADMIN')
    vi.mocked(updateProduct).mockRejectedValueOnce(
      problemError(409, 'PRODUCT_CATEGORY_ATTRIBUTES_MISMATCH', {
        detail: '2 biến thể chưa khớp bộ thuộc tính (ví dụ SF-ELBA-XAM).',
      }),
    )
    vi.mocked(updateProduct).mockResolvedValueOnce(aProduct({ widthCm: 280 }))
    renderApp('/products/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Sửa' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByLabelText(/Rộng/)).toHaveValue('240')
    fireEvent.change(within(dialog).getByLabelText(/Rộng/), { target: { value: '0' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi' }))
    expect(await within(dialog).findByText('Từ 1 đến 10.000')).toBeInTheDocument()
    expect(updateProduct).not.toHaveBeenCalled()

    fireEvent.change(within(dialog).getByLabelText(/Rộng/), { target: { value: '280' } })
    fireEvent.change(within(dialog).getByLabelText(/Bảo hành/), { target: { value: '' } })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi' }))
    expect(await within(dialog).findByRole('alert')).toHaveTextContent('SF-ELBA-XAM')

    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(vi.mocked(updateProduct).mock.lastCall).toEqual([
      1,
      {
        name: 'Sofa góc Elba',
        category: 'SOFA',
        description: 'Khung gỗ sồi, đệm mút D40',
        widthCm: 280,
        depthCm: 160,
        heightCm: 85,
        material: 'Khung gỗ dầu',
        warrantyMonths: null,
      },
    ])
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

  describe('ảnh sản phẩm', () => {
    const IMAGE = '/api/v1/product-images/3f2b8c1e-6a4d-4e7b-9c0a-1d2e3f4a5b6c.jpg'
    // Có VITE_API_URL đầy đủ thì đường dẫn được ghép thêm origin backend
    const imageSrc = expect.stringMatching(new RegExp(`${IMAGE}$`))
    const file = (name: string, type: string, size = 1024) =>
      new File([new Uint8Array(size)], name, { type })

    it('ai cũng xem được ảnh; nhân viên thiết kế không đổi được ảnh', async () => {
      signInAs('DESIGNER')
      vi.mocked(getProduct).mockResolvedValue(aProduct({ imageUrl: IMAGE }))
      renderApp('/products/1')

      expect(await screen.findByRole('img', { name: 'Sofa góc Elba' })).toHaveAttribute(
        'src',
        imageSrc,
      )
      expect(screen.queryByRole('button', { name: 'Đổi ảnh' })).not.toBeInTheDocument()
      expect(screen.queryByLabelText('Chọn file ảnh')).not.toBeInTheDocument()
    })

    it('tải ảnh lên: chặn file không phải ảnh, hiện lỗi backend, rồi hiện ảnh mới', async () => {
      signInAs('MANAGER')
      vi.mocked(uploadProductImage)
        .mockRejectedValueOnce(
          problemError(415, 'IMAGE_FORMAT_UNSUPPORTED', {
            detail: 'Chỉ nhận ảnh JPG, PNG hoặc WebP.',
          }),
        )
        .mockResolvedValueOnce(aProduct({ imageUrl: IMAGE }))
      renderApp('/products/1')

      expect(await screen.findByRole('button', { name: 'Tải ảnh lên' })).toBeInTheDocument()
      const input = screen.getByLabelText('Chọn file ảnh')

      fireEvent.change(input, { target: { files: [file('bao-gia.pdf', 'application/pdf')] } })
      expect(await screen.findByRole('alert')).toHaveTextContent('Chỉ nhận ảnh JPG, PNG hoặc WebP.')
      fireEvent.change(input, {
        target: { files: [file('lon.jpg', 'image/jpeg', 5 * 1024 * 1024 + 1)] },
      })
      expect(await screen.findByRole('alert')).toHaveTextContent('Ảnh tối đa 5 MB.')
      expect(uploadProductImage).not.toHaveBeenCalled()

      // Đuôi .jpg nhưng nội dung không phải ảnh: backend chặn
      fireEvent.change(input, { target: { files: [file('gia.jpg', 'image/jpeg')] } })
      expect(await screen.findByRole('alert')).toHaveTextContent('Chỉ nhận ảnh JPG, PNG hoặc WebP.')

      const sofa = file('sofa.jpg', 'image/jpeg')
      fireEvent.change(input, { target: { files: [sofa] } })
      expect(await screen.findByRole('img', { name: 'Sofa góc Elba' })).toHaveAttribute(
        'src',
        imageSrc,
      )
      expect(uploadProductImage).toHaveBeenLastCalledWith(1, sofa)
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Đổi ảnh' })).toBeInTheDocument()
    })

    it('gỡ ảnh sau khi xác nhận', async () => {
      signInAs('ADMIN')
      vi.mocked(getProduct).mockResolvedValue(aProduct({ imageUrl: IMAGE }))
      vi.mocked(removeProductImage).mockResolvedValue(aProduct())
      renderApp('/products/1')

      fireEvent.click(await screen.findByRole('button', { name: 'Gỡ ảnh' }))
      const confirm = await screen.findByRole('alertdialog')
      fireEvent.click(within(confirm).getByRole('button', { name: 'Gỡ ảnh' }))

      await waitFor(() => expect(removeProductImage).toHaveBeenCalledWith(1))
      expect(await screen.findByRole('button', { name: 'Tải ảnh lên' })).toBeInTheDocument()
      expect(screen.queryByRole('img', { name: 'Sofa góc Elba' })).not.toBeInTheDocument()
    })
  })

  describe('hồ sơ sản phẩm', () => {
    it('thiếu ảnh thì nhắc thêm ảnh; người không được sửa chỉ xem danh sách', async () => {
      signInAs('DESIGNER')
      renderApp('/products/1')

      const profile = await screen.findByRole('region', { name: 'Hồ sơ sản phẩm' })
      expect(within(profile).getByText('6/7 mục')).toBeInTheDocument()
      expect(within(profile).getByText('Ảnh sản phẩm')).toBeInTheDocument()
      expect(within(profile).queryByRole('button')).not.toBeInTheDocument()
    })

    it('bấm Thêm mô tả mở form sửa ở đúng ô mô tả', async () => {
      signInAs('MANAGER')
      vi.mocked(getProduct).mockResolvedValue(aProduct({ description: null }))
      renderApp('/products/1')

      const profile = await screen.findByRole('region', { name: 'Hồ sơ sản phẩm' })
      expect(within(profile).getByText('5/7 mục')).toBeInTheDocument()
      fireEvent.click(within(profile).getByRole('button', { name: 'Thêm mô tả' }))

      const dialog = await screen.findByRole('dialog')
      await waitFor(() => expect(within(dialog).getByLabelText('Mô tả')).toHaveFocus())
    })
  })
})
