import { z } from 'zod'
import {
  PRODUCT_CATEGORIES,
  type CategoryAttribute,
  type CreateProductRequest,
  type Product,
  type ProductSpecs,
  type ProductVariant,
  type ProductVariantRequest,
  type UpdateProductRequest,
} from './types'

// Khớp ProductVariantRequest bên backend. Giá giữ dạng chuỗi cho ô nhập; cho gõ kèm dấu chấm, dấu cách ngăn nghìn.
// options[i] là id giá trị (dạng chuỗi, '' là chưa chọn) của thuộc tính thứ i trong bộ của loại sản phẩm
const variantShape = z.object({
  sku: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập SKU')
    .max(50, 'Tối đa 50 ký tự')
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, 'SKU chỉ gồm chữ không dấu, số và . _ -'),
  // Chỉ dùng khi loại sản phẩm không có bộ thuộc tính
  name: z.string().trim().max(150, 'Tối đa 150 ký tự'),
  price: z
    .string()
    .trim()
    .min(1, 'Vui lòng nhập giá')
    .regex(/^[\d.,\s]+$/, 'Giá chỉ gồm chữ số')
    .refine((value) => digitsOf(value).length <= 15, 'Giá quá lớn'),
  options: z.array(z.string()),
})

export type VariantFormValues = z.infer<typeof variantShape>

// Không có bộ thuộc tính: gõ tên. Có bộ: chọn đủ thuộc tính bắt buộc, và ít nhất một giá trị
function checkVariant(
  values: VariantFormValues,
  attributes: CategoryAttribute[],
  ctx: z.RefinementCtx,
  path: (string | number)[] = [],
) {
  if (attributes.length === 0) {
    if (!values.name) {
      ctx.addIssue({
        code: 'custom',
        path: [...path, 'name'],
        message: 'Vui lòng nhập tên biến thể',
      })
    }
    return
  }
  attributes.forEach((attribute, index) => {
    if (attribute.required && !values.options[index]) {
      ctx.addIssue({
        code: 'custom',
        path: [...path, 'options', index],
        message: `Vui lòng chọn ${attribute.name.toLowerCase()}`,
      })
    }
  })
  const anyRequired = attributes.some((attribute) => attribute.required)
  if (!anyRequired && attributes.every((_, index) => !values.options[index])) {
    ctx.addIssue({
      code: 'custom',
      path: [...path, 'options', 0],
      message: 'Chọn ít nhất một giá trị',
    })
  }
}

export const variantFormSchemaFor = (attributes: CategoryAttribute[]) =>
  variantShape.superRefine((values, ctx) => checkVariant(values, attributes, ctx))

// Ô số nguyên không bắt buộc; '' là chưa nhập
const optionalWhole = (max: number, min: number) =>
  z
    .string()
    .trim()
    .regex(/^\d*$/, 'Chỉ nhập số nguyên')
    .refine((value) => value === '' || (Number(value) >= min && Number(value) <= max), {
      message: `Từ ${min} đến ${max.toLocaleString('vi-VN')}`,
    })

const productInfoShape = {
  name: z.string().trim().min(1, 'Vui lòng nhập tên sản phẩm').max(200, 'Tối đa 200 ký tự'),
  category: z.enum(PRODUCT_CATEGORIES),
  description: z.string().trim().max(2000, 'Tối đa 2000 ký tự'),
  widthCm: optionalWhole(10_000, 1),
  depthCm: optionalWhole(10_000, 1),
  heightCm: optionalWhole(10_000, 1),
  material: z.string().trim().max(200, 'Tối đa 200 ký tự'),
  warrantyMonths: optionalWhole(600, 0),
}

export const productInfoSchema = z.object(productInfoShape)
export type ProductInfoFormValues = z.infer<typeof productInfoSchema>

const createProductShape = z.object({
  ...productInfoShape,
  variants: z.array(variantShape).min(1, 'Cần ít nhất một biến thể').max(50),
})

export type CreateProductFormValues = z.infer<typeof createProductShape>

// Thêm sản phẩm kèm biến thể; SKU hoặc bộ giá trị trùng ngay trong form thì báo ở dòng sau, không đợi backend
export const createProductSchemaFor = (attributes: CategoryAttribute[]) =>
  createProductShape.superRefine(({ variants }, ctx) => {
    const skus = new Set<string>()
    const combos = new Set<string>()
    variants.forEach((variant, index) => {
      checkVariant(variant, attributes, ctx, ['variants', index])
      const sku = variant.sku.trim().toUpperCase()
      if (sku && skus.has(sku)) {
        ctx.addIssue({
          code: 'custom',
          path: ['variants', index, 'sku'],
          message: 'SKU bị trùng với dòng phía trên',
        })
      }
      skus.add(sku)
      const combo = selectedValueIds(variant, attributes)
        .sort((a, b) => a - b)
        .join('-')
      if (combo && combos.has(combo)) {
        ctx.addIssue({
          code: 'custom',
          path: ['variants', index, 'options'],
          message: 'Trùng giá trị với dòng phía trên',
        })
      }
      combos.add(combo)
    })
  })

export const emptyVariantForm: VariantFormValues = { sku: '', name: '', price: '', options: [] }

const emptySpecsForm = {
  widthCm: '',
  depthCm: '',
  heightCm: '',
  material: '',
  warrantyMonths: '',
}

export const emptyProductForm: CreateProductFormValues = {
  name: '',
  category: 'SOFA',
  description: '',
  ...emptySpecsForm,
  variants: [emptyVariantForm],
}

const textOf = (value: number | null) => (value === null ? '' : String(value))

export const toProductInfoForm = (product: Product): ProductInfoFormValues => ({
  name: product.name,
  category: product.category,
  description: product.description ?? '',
  widthCm: textOf(product.widthCm),
  depthCm: textOf(product.depthCm),
  heightCm: textOf(product.heightCm),
  material: product.material ?? '',
  warrantyMonths: textOf(product.warrantyMonths),
})

// Giá trị đang có của biến thể xếp theo thứ tự thuộc tính trong bộ
export const toVariantForm = (
  variant: ProductVariant | undefined,
  attributes: CategoryAttribute[],
): VariantFormValues =>
  variant
    ? {
        sku: variant.sku,
        name: variant.options.length ? '' : variant.name,
        price: String(variant.price),
        options: attributes.map((attribute) =>
          textOf(
            variant.options.find((option) => option.attributeId === attribute.attributeId)
              ?.valueId ?? null,
          ),
        ),
      }
    : { ...emptyVariantForm, options: attributes.map(() => '') }

// Ô giá cho gõ "12.500.000"; bỏ hết ký tự không phải số trước khi đổi sang số
export const parsePrice = (value: string): number | null => {
  const digits = digitsOf(value)
  return digits ? Number(digits) : null
}

// Bỏ qua phần tử thừa khi loại sản phẩm vừa đổi sang bộ ngắn hơn
const selectedValueIds = (values: VariantFormValues, attributes: CategoryAttribute[]) =>
  attributes
    .map((_, index) => values.options[index] ?? '')
    .filter(Boolean)
    .map(Number)

// Tên sẽ được backend ghép, để xem trước trong form
export const previewVariantName = (
  values: Pick<VariantFormValues, 'options'>,
  attributes: CategoryAttribute[],
) =>
  attributes
    .map(
      (attribute, index) =>
        attribute.values.find((value) => String(value.id) === values.options[index])?.value,
    )
    .filter(Boolean)
    .join(', ')

export const toVariantRequest = (
  values: VariantFormValues,
  attributes: CategoryAttribute[],
): ProductVariantRequest => ({
  sku: values.sku,
  name: attributes.length ? null : values.name,
  price: parsePrice(values.price) ?? 0,
  attributeValueIds: selectedValueIds(values, attributes),
})

const numberOf = (value: string) => (value === '' ? null : Number(value))

const toSpecs = (values: ProductInfoFormValues): ProductSpecs => ({
  widthCm: numberOf(values.widthCm),
  depthCm: numberOf(values.depthCm),
  heightCm: numberOf(values.heightCm),
  material: values.material || null,
  warrantyMonths: numberOf(values.warrantyMonths),
})

export const toUpdateProductRequest = (values: ProductInfoFormValues): UpdateProductRequest => ({
  name: values.name,
  category: values.category,
  description: values.description || null,
  ...toSpecs(values),
})

export const toCreateProductRequest = (
  values: CreateProductFormValues,
  attributes: CategoryAttribute[],
): CreateProductRequest => ({
  ...toUpdateProductRequest(values),
  variants: values.variants.map((variant) => toVariantRequest(variant, attributes)),
})

function digitsOf(value: string) {
  return value.replace(/\D/g, '')
}

// Khớp backend: JPG, PNG, WebP, tối đa 5 MB. Kiểm trước để báo ngay, khỏi chờ tải lên
export const IMAGE_ACCEPT = 'image/jpeg,image/png,image/webp'
export const MAX_IMAGE_MB = 5

export function checkImageFile(file: File): string | null {
  if (!IMAGE_ACCEPT.split(',').includes(file.type)) return 'Chỉ nhận ảnh JPG, PNG hoặc WebP.'
  if (file.size === 0) return 'File ảnh rỗng.'
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `Ảnh tối đa ${MAX_IMAGE_MB} MB.`
  return null
}
