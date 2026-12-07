// Khớp DTO bên backend (module product)

// Khớp CHECK constraint của bảng products
export const PRODUCT_CATEGORIES = [
  'SOFA',
  'TABLE',
  'CHAIR',
  'BED',
  'WARDROBE',
  'CABINET',
  'SHELF',
  'DECOR',
  'OTHER',
] as const
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number]

export interface ProductVariant {
  id: number
  // Đã chuẩn hóa về chữ in hoa
  sku: string
  name: string
  // VND, không có số lẻ
  price: number
  createdAt: string
  updatedAt: string
}

// Chi tiết sản phẩm (ProductResponse), biến thể theo thứ tự thêm vào
export interface Product {
  id: number
  name: string
  category: ProductCategory
  description: string | null
  variants: ProductVariant[]
  createdAt: string
  updatedAt: string
}

// Một dòng trong danh mục (ProductSummaryResponse); giá null khi chưa có biến thể
export interface ProductSummary {
  id: number
  name: string
  category: ProductCategory
  variantCount: number
  minPrice: number | null
  maxPrice: number | null
  createdAt: string
  updatedAt: string
}

export interface ProductVariantRequest {
  sku: string
  name: string
  price: number
}

export interface CreateProductRequest {
  name: string
  category: ProductCategory
  description: string | null
  variants: ProductVariantRequest[]
}

export interface UpdateProductRequest {
  name: string
  category: ProductCategory
  description: string | null
}

// Query string của GET /products; page bắt đầu từ 0
export interface ProductSearchParams {
  q?: string
  category?: ProductCategory
  page: number
  size: number
}
