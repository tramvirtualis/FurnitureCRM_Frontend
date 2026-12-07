import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  addVariant,
  createProduct,
  deleteProduct,
  deleteVariant,
  getProduct,
  searchProducts,
  updateProduct,
  updateVariant,
} from './api'
import type { ProductSearchParams, ProductVariantRequest, UpdateProductRequest } from './types'

export const productKeys = {
  all: ['products'] as const,
  lists: () => [...productKeys.all, 'list'] as const,
  list: (params: ProductSearchParams) => [...productKeys.lists(), params] as const,
  detail: (id: number) => [...productKeys.all, 'detail', id] as const,
}

// Giữ trang cũ trên màn hình trong lúc tải trang / bộ lọc mới, tránh bảng nhấp nháy
export function useProducts(params: ProductSearchParams) {
  return useQuery({
    queryKey: productKeys.list(params),
    queryFn: () => searchProducts(params),
    placeholderData: keepPreviousData,
  })
}

export function useProduct(id: number, enabled = true) {
  return useQuery({
    queryKey: productKeys.detail(id),
    queryFn: () => getProduct(id),
    enabled,
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createProduct,
    onSuccess: (product) => {
      queryClient.setQueryData(productKeys.detail(product.id), product)
      return queryClient.invalidateQueries({ queryKey: productKeys.lists() })
    },
  })
}

export function useUpdateProduct(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: UpdateProductRequest) => updateProduct(id, body),
    onSuccess: (product) => {
      queryClient.setQueryData(productKeys.detail(id), product)
      return queryClient.invalidateQueries({ queryKey: productKeys.lists() })
    },
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: productKeys.detail(id) })
      return queryClient.invalidateQueries({ queryKey: productKeys.lists() })
    },
  })
}

// Đổi biến thể làm đổi chi tiết sản phẩm và số biến thể / khoảng giá ở danh mục
function useInvalidateProduct(productId: number) {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: productKeys.detail(productId) }),
      queryClient.invalidateQueries({ queryKey: productKeys.lists() }),
    ])
}

export function useAddVariant(productId: number) {
  const invalidate = useInvalidateProduct(productId)
  return useMutation({
    mutationFn: (body: ProductVariantRequest) => addVariant(productId, body),
    onSuccess: invalidate,
  })
}

export function useUpdateVariant(productId: number) {
  const invalidate = useInvalidateProduct(productId)
  return useMutation({
    mutationFn: ({ variantId, body }: { variantId: number; body: ProductVariantRequest }) =>
      updateVariant(productId, variantId, body),
    onSuccess: invalidate,
  })
}

export function useDeleteVariant(productId: number) {
  const invalidate = useInvalidateProduct(productId)
  return useMutation({
    mutationFn: (variantId: number) => deleteVariant(productId, variantId),
    onSuccess: invalidate,
  })
}
