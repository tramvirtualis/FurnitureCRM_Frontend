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

// Giá trị biến thể đã chọn cho một thuộc tính
export interface VariantOption {
  attributeId: number
  attributeName: string
  valueId: number
  value: string
}

export interface ProductVariant {
  id: number
  // Đã chuẩn hóa về chữ in hoa
  sku: string
  // Ghép từ các giá trị thuộc tính theo thứ tự của bộ, hoặc tên gõ tự do
  name: string
  // VND, không có số lẻ
  price: number
  // Theo thứ tự thuộc tính trong bộ của loại; rỗng khi tên gõ tự do
  options: VariantOption[]
  createdAt: string
  updatedAt: string
}

// Thông số cố định của sản phẩm; null là chưa nhập
export interface ProductSpecs {
  widthCm: number | null
  depthCm: number | null
  heightCm: number | null
  material: string | null
  warrantyMonths: number | null
}

// Chi tiết sản phẩm (ProductResponse), biến thể theo thứ tự thêm vào
export interface Product extends ProductSpecs {
  id: number
  name: string
  category: ProductCategory
  // Đường dẫn ảnh chính tương đối với gốc backend, đi qua assetUrl; null là chưa có ảnh
  imageUrl: string | null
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
  imageUrl: string | null
  variantCount: number
  minPrice: number | null
  maxPrice: number | null
  createdAt: string
  updatedAt: string
}

// Có chọn giá trị thuộc tính thì backend tự ghép tên và bỏ qua name
export interface ProductVariantRequest {
  sku: string
  name: string | null
  price: number
  attributeValueIds: number[]
}

export interface UpdateProductRequest extends ProductSpecs {
  name: string
  category: ProductCategory
  description: string | null
}

export interface CreateProductRequest extends UpdateProductRequest {
  variants: ProductVariantRequest[]
}

// Query string của GET /products; page bắt đầu từ 0
export interface ProductSearchParams {
  q?: string
  category?: ProductCategory
  page: number
  size: number
}

// ----- Thuộc tính -----

export interface AttributeValue {
  id: number
  value: string
  // false: đã ngừng dùng, biến thể mới không chọn được
  active: boolean
}

// Thuộc tính kèm mọi giá trị theo thứ tự hiện trong ô chọn
export interface ProductAttribute {
  id: number
  name: string
  values: AttributeValue[]
  // Các loại có thuộc tính này trong bộ
  categories: ProductCategory[]
  createdAt: string
  updatedAt: string
}

// Một thuộc tính trong bộ của loại sản phẩm
export interface CategoryAttribute {
  attributeId: number
  name: string
  required: boolean
  values: AttributeValue[]
}

// Bộ thuộc tính của một loại; rỗng thì biến thể gõ tên tự do
export interface CategoryAttributes {
  category: ProductCategory
  attributes: CategoryAttribute[]
}

// values chỉ dùng khi thêm thuộc tính
export interface ProductAttributeRequest {
  name: string
  values?: string[]
}

export interface AttributeValueRequest {
  value: string
  active?: boolean
}

// Thứ tự trong danh sách là thứ tự ghép tên biến thể
export interface CategoryAttributesRequest {
  attributes: { attributeId: number; required: boolean }[]
}
