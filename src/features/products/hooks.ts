import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useMemo } from 'react'
import {
  addAttributeValue,
  addVariant,
  createAttribute,
  createProduct,
  deleteAttribute,
  deleteAttributeValue,
  deleteProduct,
  deleteVariant,
  getProduct,
  listAttributes,
  listCategoryAttributes,
  removeProductImage,
  renameAttribute,
  replaceCategoryAttributes,
  searchProducts,
  updateAttributeValue,
  updateProduct,
  updateVariant,
  uploadProductImage,
} from './api'
import type {
  AttributeValueRequest,
  CategoryAttribute,
  CategoryAttributes,
  CategoryAttributesRequest,
  Product,
  ProductAttributeRequest,
  ProductCategory,
  ProductSearchParams,
  ProductVariantRequest,
  UpdateProductRequest,
} from './types'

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

// Ảnh hiện cả ở danh sách nên làm mới danh sách sau khi đổi
function useOnImageSaved(id: number) {
  const queryClient = useQueryClient()
  return (product: Product) => {
    queryClient.setQueryData(productKeys.detail(id), product)
    return queryClient.invalidateQueries({ queryKey: productKeys.lists() })
  }
}

export function useUploadProductImage(id: number) {
  const onSaved = useOnImageSaved(id)
  return useMutation({
    mutationFn: (file: File) => uploadProductImage(id, file),
    onSuccess: onSaved,
  })
}

export function useRemoveProductImage(id: number) {
  const onSaved = useOnImageSaved(id)
  return useMutation({ mutationFn: () => removeProductImage(id), onSuccess: onSaved })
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

// ----- Thuộc tính -----

export const attributeKeys = {
  all: ['product-attributes'] as const,
  categories: ['product-categories'] as const,
}

export function useProductAttributes() {
  return useQuery({ queryKey: attributeKeys.all, queryFn: listAttributes })
}

export function useCategoryAttributeSets() {
  return useQuery({ queryKey: attributeKeys.categories, queryFn: listCategoryAttributes })
}

// Bộ thuộc tính của một loại; [] khi loại chưa có bộ hoặc đang tải
export function useCategoryAttributes(category: ProductCategory) {
  const query = useCategoryAttributeSets()
  const attributes = useMemo(
    () => query.data?.find((set) => set.category === category)?.attributes ?? NO_ATTRIBUTES,
    [query.data, category],
  )
  return { ...query, attributes }
}

const NO_ATTRIBUTES: CategoryAttribute[] = []

// Tra bộ thuộc tính đã tải theo loại, cho resolver của form mà loại nằm ngay trong giá trị form
export function useCategoryAttributesLookup() {
  const queryClient = useQueryClient()
  return useCallback(
    (category: ProductCategory) =>
      queryClient
        .getQueryData<CategoryAttributes[]>(attributeKeys.categories)
        ?.find((set) => set.category === category)?.attributes ?? NO_ATTRIBUTES,
    [queryClient],
  )
}

// Đổi tên giá trị hoặc thứ tự bộ làm đổi tên biến thể, nên tải lại cả sản phẩm
function useInvalidateAttributes() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: attributeKeys.all }),
      queryClient.invalidateQueries({ queryKey: attributeKeys.categories }),
      queryClient.invalidateQueries({ queryKey: productKeys.all }),
    ])
}

export function useCreateAttribute() {
  const invalidate = useInvalidateAttributes()
  return useMutation({ mutationFn: createAttribute, onSuccess: invalidate })
}

export function useRenameAttribute() {
  const invalidate = useInvalidateAttributes()
  return useMutation({
    mutationFn: ({ id, body }: { id: number; body: ProductAttributeRequest }) =>
      renameAttribute(id, body),
    onSuccess: invalidate,
  })
}

export function useDeleteAttribute() {
  const invalidate = useInvalidateAttributes()
  return useMutation({ mutationFn: deleteAttribute, onSuccess: invalidate })
}

export function useSaveAttributeValue(attributeId: number) {
  const invalidate = useInvalidateAttributes()
  return useMutation({
    // Có valueId là sửa, không có là thêm vào cuối
    mutationFn: ({ valueId, body }: { valueId?: number; body: AttributeValueRequest }) =>
      valueId === undefined
        ? addAttributeValue(attributeId, body)
        : updateAttributeValue(attributeId, valueId, body),
    onSuccess: invalidate,
  })
}

export function useDeleteAttributeValue(attributeId: number) {
  const invalidate = useInvalidateAttributes()
  return useMutation({
    mutationFn: (valueId: number) => deleteAttributeValue(attributeId, valueId),
    onSuccess: invalidate,
  })
}

export function useReplaceCategoryAttributes(category: ProductCategory) {
  const invalidate = useInvalidateAttributes()
  return useMutation({
    mutationFn: (body: CategoryAttributesRequest) => replaceCategoryAttributes(category, body),
    onSuccess: invalidate,
  })
}
