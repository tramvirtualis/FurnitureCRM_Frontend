import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type {
  AttributeValue,
  AttributeValueRequest,
  CategoryAttributes,
  CategoryAttributesRequest,
  CreateProductRequest,
  Product,
  ProductAttribute,
  ProductAttributeRequest,
  ProductCategory,
  ProductSearchParams,
  ProductSummary,
  ProductVariant,
  ProductVariantRequest,
  UpdateProductRequest,
} from './types'

export async function searchProducts(params: ProductSearchParams): Promise<Page<ProductSummary>> {
  const { data } = await apiClient.get<Page<ProductSummary>>('/products', { params })
  return data
}

export async function getProduct(id: number): Promise<Product> {
  const { data } = await apiClient.get<Product>(`/products/${id}`)
  return data
}

export async function createProduct(body: CreateProductRequest): Promise<Product> {
  const { data } = await apiClient.post<Product>('/products', body)
  return data
}

export async function updateProduct(id: number, body: UpdateProductRequest): Promise<Product> {
  const { data } = await apiClient.put<Product>(`/products/${id}`, body)
  return data
}

export async function deleteProduct(id: number): Promise<void> {
  await apiClient.delete(`/products/${id}`)
}

// Trường file; định dạng và dung lượng backend kiểm lại theo nội dung file
export async function uploadProductImage(id: number, file: File): Promise<Product> {
  const body = new FormData()
  body.append('file', file)
  const { data } = await apiClient.put<Product>(`/products/${id}/image`, body, {
    // Ghi đè JSON mặc định; trình duyệt tự thêm boundary
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}

export async function removeProductImage(id: number): Promise<Product> {
  const { data } = await apiClient.delete<Product>(`/products/${id}/image`)
  return data
}

export async function addVariant(
  productId: number,
  body: ProductVariantRequest,
): Promise<ProductVariant> {
  const { data } = await apiClient.post<ProductVariant>(`/products/${productId}/variants`, body)
  return data
}

export async function updateVariant(
  productId: number,
  variantId: number,
  body: ProductVariantRequest,
): Promise<ProductVariant> {
  const { data } = await apiClient.put<ProductVariant>(
    `/products/${productId}/variants/${variantId}`,
    body,
  )
  return data
}

export async function deleteVariant(productId: number, variantId: number): Promise<void> {
  await apiClient.delete(`/products/${productId}/variants/${variantId}`)
}

// ----- Thuộc tính -----

export async function listAttributes(): Promise<ProductAttribute[]> {
  const { data } = await apiClient.get<ProductAttribute[]>('/product-attributes')
  return data
}

export async function createAttribute(body: ProductAttributeRequest): Promise<ProductAttribute> {
  const { data } = await apiClient.post<ProductAttribute>('/product-attributes', body)
  return data
}

export async function renameAttribute(
  id: number,
  body: ProductAttributeRequest,
): Promise<ProductAttribute> {
  const { data } = await apiClient.put<ProductAttribute>(`/product-attributes/${id}`, body)
  return data
}

export async function deleteAttribute(id: number): Promise<void> {
  await apiClient.delete(`/product-attributes/${id}`)
}

export async function addAttributeValue(
  attributeId: number,
  body: AttributeValueRequest,
): Promise<AttributeValue> {
  const { data } = await apiClient.post<AttributeValue>(
    `/product-attributes/${attributeId}/values`,
    body,
  )
  return data
}

export async function updateAttributeValue(
  attributeId: number,
  valueId: number,
  body: AttributeValueRequest,
): Promise<AttributeValue> {
  const { data } = await apiClient.put<AttributeValue>(
    `/product-attributes/${attributeId}/values/${valueId}`,
    body,
  )
  return data
}

export async function deleteAttributeValue(attributeId: number, valueId: number): Promise<void> {
  await apiClient.delete(`/product-attributes/${attributeId}/values/${valueId}`)
}

// Đủ mọi loại sản phẩm, loại chưa có bộ thì danh sách rỗng
export async function listCategoryAttributes(): Promise<CategoryAttributes[]> {
  const { data } = await apiClient.get<CategoryAttributes[]>('/product-categories')
  return data
}

export async function replaceCategoryAttributes(
  category: ProductCategory,
  body: CategoryAttributesRequest,
): Promise<CategoryAttributes> {
  const { data } = await apiClient.put<CategoryAttributes>(
    `/product-categories/${category}/attributes`,
    body,
  )
  return data
}
