import type { Product } from './types'

// id ô chọn file ảnh trong ProductImageCard; bấm "Thêm ảnh" ở thước hồ sơ là mở hộp chọn file
export const PRODUCT_IMAGE_INPUT_ID = 'product-image-input'

// Một mục của hồ sơ sản phẩm; focusId là ô trong form sửa thông tin (hoặc ô chọn ảnh)
export type ProductProfileItem = { label: string; done: boolean; focusId?: string }

// Tên, loại, biến thể bắt buộc khi tạo nên luôn có; phần còn lại là thứ khách hỏi khi xem hàng
export function productProfileItems(product: Product): ProductProfileItem[] {
  const { widthCm, depthCm, heightCm } = product
  return [
    { label: 'Tên và loại sản phẩm', done: true },
    { label: 'Biến thể có giá', done: product.variants.length > 0 },
    { label: 'Ảnh sản phẩm', done: !!product.imageUrl, focusId: PRODUCT_IMAGE_INPUT_ID },
    { label: 'Mô tả', done: !!product.description, focusId: 'product-description' },
    {
      label: 'Kích thước đủ 3 chiều',
      done: widthCm !== null && depthCm !== null && heightCm !== null,
      focusId: 'product-widthCm',
    },
    { label: 'Chất liệu', done: !!product.material, focusId: 'product-material' },
    { label: 'Bảo hành', done: product.warrantyMonths !== null, focusId: 'product-warrantyMonths' },
  ]
}
