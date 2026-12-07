import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type {
  CreateProductRequest,
  Product,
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
