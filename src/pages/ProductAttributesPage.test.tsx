import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import {
  createAttribute,
  deleteAttribute,
  listAttributes,
  listCategoryAttributes,
  replaceCategoryAttributes,
  updateAttributeValue,
} from '@/features/products/api'
import { anAttribute, categorySets, signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/products/api')

const size = anAttribute({
  id: 2,
  name: 'Kích thước',
  values: [
    { id: 201, value: '2m4', active: true },
    { id: 202, value: '2m8', active: true },
  ],
})
const material = anAttribute({
  id: 3,
  name: 'Chất liệu bọc',
  values: [{ id: 301, value: 'Vải bố', active: true }],
})

describe('ProductAttributesPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(listAttributes).mockResolvedValue([material, size, anAttribute()])
    vi.mocked(listCategoryAttributes).mockResolvedValue(categorySets())
  })

  it('hiện bộ thuộc tính theo loại và giá trị; nhân viên kinh doanh chỉ xem', async () => {
    signInAs('SALE')
    renderApp('/product-attributes')

    const sofa = (await screen.findByRole('cell', { name: 'Sofa' })).closest('tr')!
    expect(within(sofa).getByText('Màu')).toBeInTheDocument()
    expect(within(sofa).getByText('Chất liệu bọc (không bắt buộc)')).toBeInTheDocument()
    const other = screen.getByRole('cell', { name: 'Khác' }).closest('tr')!
    expect(within(other).getByText(/biến thể gõ tên tự do/)).toBeInTheDocument()
    const colors = screen.getByRole('list', { name: 'Giá trị của Màu' })
    expect(within(colors).getByText('Be')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Thêm thuộc tính' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Sửa bộ thuộc tính/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Sửa giá trị/ })).not.toBeInTheDocument()
  })

  it('thêm thuộc tính kèm giá trị ban đầu, mỗi dòng một giá trị', async () => {
    signInAs('MANAGER')
    vi.mocked(createAttribute).mockResolvedValue(anAttribute({ id: 4, name: 'Chân' }))
    renderApp('/product-attributes')

    fireEvent.click(await screen.findByRole('button', { name: 'Thêm thuộc tính' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Tên thuộc tính/), { target: { value: 'Chân' } })
    fireEvent.change(within(dialog).getByLabelText(/Giá trị ban đầu/), {
      target: { value: 'Gỗ\n\n gỗ ' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm thuộc tính' }))
    expect(await within(dialog).findByText('"gỗ" bị trùng')).toBeInTheDocument()

    fireEvent.change(within(dialog).getByLabelText(/Giá trị ban đầu/), {
      target: { value: 'Gỗ sồi\n Kim loại \n' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Thêm thuộc tính' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(vi.mocked(createAttribute).mock.lastCall?.[0]).toEqual({
      name: 'Chân',
      values: ['Gỗ sồi', 'Kim loại'],
    })
  })

  it('đổi tên và ngừng dùng một giá trị', async () => {
    signInAs('ADMIN')
    vi.mocked(updateAttributeValue).mockResolvedValue({ id: 101, value: 'Xám tro', active: false })
    renderApp('/product-attributes')

    fireEvent.click(await screen.findByRole('button', { name: 'Sửa giá trị Xám' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByLabelText(/Đang dùng/)).toBeChecked()
    fireEvent.change(within(dialog).getByLabelText(/^Giá trị/), { target: { value: 'Xám tro' } })
    fireEvent.click(within(dialog).getByLabelText(/Đang dùng/))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu thay đổi' }))

    await waitFor(() =>
      expect(updateAttributeValue).toHaveBeenCalledWith(1, 101, {
        value: 'Xám tro',
        active: false,
      }),
    )
  })

  it('xóa thuộc tính đang dùng thì hiện thông báo backend', async () => {
    signInAs('ADMIN')
    vi.mocked(deleteAttribute).mockRejectedValue(
      problemError(409, 'PRODUCT_ATTRIBUTE_IN_USE', {
        detail: 'Thuộc tính đang nằm trong bộ thuộc tính của loại SOFA.',
      }),
    )
    renderApp('/product-attributes')

    fireEvent.click(await screen.findByRole('button', { name: 'Xóa thuộc tính Màu' }))
    const confirm = await screen.findByRole('alertdialog')
    fireEvent.click(within(confirm).getByRole('button', { name: 'Xóa thuộc tính' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('loại SOFA')
    expect(deleteAttribute).toHaveBeenCalledWith(1, expect.anything())
  })

  it('sửa bộ thuộc tính: đổi thứ tự, bỏ bắt buộc, bỏ thuộc tính', async () => {
    signInAs('MANAGER')
    vi.mocked(replaceCategoryAttributes).mockRejectedValueOnce(
      problemError(409, 'PRODUCT_CATEGORY_ATTRIBUTES_MISMATCH', {
        detail: '1 biến thể chưa khớp bộ thuộc tính (ví dụ SF-ELBA-XAM).',
      }),
    )
    vi.mocked(replaceCategoryAttributes).mockResolvedValueOnce(categorySets()[0]!)
    renderApp('/product-attributes')

    fireEvent.click(await screen.findByRole('button', { name: 'Sửa bộ thuộc tính Sofa' }))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Đưa Kích thước lên' }))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Bỏ Chất liệu bọc' }))
    fireEvent.click(within(dialog).getAllByLabelText('Bắt buộc')[1]!)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu bộ thuộc tính' }))

    expect(await within(dialog).findByRole('alert')).toHaveTextContent('SF-ELBA-XAM')
    expect(replaceCategoryAttributes).toHaveBeenCalledWith('SOFA', {
      attributes: [
        { attributeId: 2, required: true },
        { attributeId: 1, required: false },
      ],
    })

    fireEvent.click(within(dialog).getByRole('button', { name: 'Lưu bộ thuộc tính' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})
