import { z } from 'zod'
import {
  PRODUCT_CATEGORIES,
  type CreateProductRequest,
  type Product,
  type ProductVariant,
  type ProductVariantRequest,
  type UpdateProductRequest,
} from './types'

// Khớp ProductVariantRequest bên backend. Giá giữ dạng chuỗi cho ô nhập; cho gõ kèm dấu chấm, dấu cách ngăn nghìn
export const variantFormSchema = z.object({
  sku: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập SKU')
    .max(50, 'Tối đa 50 ký tự')
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'SKU chỉ gồm chữ không dấu, số và . _ -'),
  name: z.string().trim().min(1, 'Vui lòng nhập tên biến thể').max(150, 'Tối đa 150 ký tự'),
  price: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập giá')
    .regex(/^[\d.,\s]+$/, 'Giá chỉ gồm chữ số')
    .refine((value) => digitsOf(value).length <= 15, 'Giá quá lớn'),
})

export type VariantFormValues = z.infer<typeof variantFormSchema>

const productInfoShape = {
  name: z.string().trim().min(1, 'Vui lòng nhập tên sản phẩm').max(200, 'Tối đa 200 ký tự'),
  category: z.enum(PRODUCT_CATEGORIES),
  description: z.string().trim().max(2000, 'Tối đa 2000 ký tự'),
}

export const productInfoSchema = z.object(productInfoShape)
export type ProductInfoFormValues = z.infer<typeof productInfoSchema>

// Thêm sản phẩm kèm biến thể; SKU trùng ngay trong form thì báo ở dòng sau, không đợi backend
export const createProductSchema = z
  .object({
    ...productInfoShape,
    variants: z.array(variantFormSchema).min(1, 'Cần ít nhất một biến thể').max(50),
  })
  .superRefine(({ variants }, ctx) => {
    const seen = new Set<string>()
    variants.forEach((variant, index) => {
      const sku = variant.sku.trim().toUpperCase()
      if (sku && seen.has(sku)) {
        ctx.addIssue({
          code: 'custom',
          path: ['variants', index, 'sku'],
          message: 'SKU bị trùng với dòng phía trên',
        })
      }
      seen.add(sku)
    })
  })

export type CreateProductFormValues = z.infer<typeof createProductSchema>

export const emptyVariantForm: VariantFormValues = { sku: '', name: '', price: '' }

export const emptyProductForm: CreateProductFormValues = {
  name: '',
  category: 'SOFA',
  description: '',
  variants: [emptyVariantForm],
}

export const toProductInfoForm = (product: Product): ProductInfoFormValues => ({
  name: product.name,
  category: product.category,
  description: product.description ?? '',
})

export const toVariantForm = (variant?: ProductVariant): VariantFormValues =>
  variant
    ? { sku: variant.sku, name: variant.name, price: String(variant.price) }
    : emptyVariantForm

// Ô giá cho gõ "12.500.000"; bỏ hết ký tự không phải số trước khi đổi sang số
export const parsePrice = (value: string): number | null => {
  const digits = digitsOf(value)
  return digits ? Number(digits) : null
}

export const toVariantRequest = (values: VariantFormValues): ProductVariantRequest => ({
  sku: values.sku,
  name: values.name,
  price: parsePrice(values.price) ?? 0,
})

export const toUpdateProductRequest = (values: ProductInfoFormValues): UpdateProductRequest => ({
  name: values.name,
  category: values.category,
  description: values.description || null,
})

export const toCreateProductRequest = (values: CreateProductFormValues): CreateProductRequest => ({
  ...toUpdateProductRequest(values),
  variants: values.variants.map(toVariantRequest),
})

function digitsOf(value: string) {
  return value.replace(/\D/g, '')
}
