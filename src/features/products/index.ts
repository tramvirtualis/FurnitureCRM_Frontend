export { PRODUCT_IMAGE_INPUT_ID, productProfileItems } from './completeness'
export { default as AttributeFormDialog } from './components/AttributeFormDialog'
export { default as AttributeValueDialog } from './components/AttributeValueDialog'
export { default as CategoryAttributesDialog } from './components/CategoryAttributesDialog'
export { default as ProductFilters } from './components/ProductFilters'
export { default as ProductFormDialog } from './components/ProductFormDialog'
export { default as ProductGrid } from './components/ProductGrid'
export { default as ProductImageCard } from './components/ProductImageCard'
export { default as ProductInfoDialog } from './components/ProductInfoDialog'
export { default as ProductTable } from './components/ProductTable'
export { default as VariantFormDialog } from './components/VariantFormDialog'
export { default as VariantTable } from './components/VariantTable'
export {
  useCategoryAttributeSets,
  useDeleteAttribute,
  useDeleteAttributeValue,
  useDeleteProduct,
  useDeleteVariant,
  useProduct,
  useProductAttributes,
  useProducts,
} from './hooks'
export { canEditProducts, CATEGORY_LABELS, formatPriceRange } from './labels'
export type {
  AttributeValue,
  CategoryAttributes,
  Product,
  ProductAttribute,
  ProductCategory,
  ProductSummary,
  ProductVariant,
} from './types'
export { PRODUCT_CATEGORIES } from './types'
