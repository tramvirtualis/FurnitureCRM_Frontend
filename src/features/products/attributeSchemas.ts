import { z } from 'zod'
import type { AttributeValue, ProductAttribute, ProductAttributeRequest } from './types'

// Khớp ProductAttributeRequest bên backend; giá trị ban đầu gõ mỗi dòng một giá trị
export const attributeFormSchema = z
  .object({
    name: z.string().trim().min(1, 'Vui lòng nhập tên thuộc tính').max(60, 'Tối đa 60 ký tự'),
    values: z.string(),
  })
  .superRefine(({ values }, ctx) => {
    const seen = new Set<string>()
    for (const value of linesOf(values)) {
      if (value.length > 60) {
        ctx.addIssue({ code: 'custom', path: ['values'], message: `"${value}" dài quá 60 ký tự` })
        return
      }
      const key = value.toLowerCase()
      if (seen.has(key)) {
        ctx.addIssue({ code: 'custom', path: ['values'], message: `"${value}" bị trùng` })
        return
      }
      seen.add(key)
    }
  })

export type AttributeFormValues = z.infer<typeof attributeFormSchema>

export const toAttributeForm = (attribute?: ProductAttribute): AttributeFormValues => ({
  name: attribute?.name ?? '',
  values: '',
})

export const toAttributeRequest = (values: AttributeFormValues): ProductAttributeRequest => ({
  name: values.name,
  values: linesOf(values.values),
})

// Khớp AttributeValueRequest bên backend
export const attributeValueFormSchema = z.object({
  value: z.string().trim().min(1, 'Vui lòng nhập giá trị').max(60, 'Tối đa 60 ký tự'),
  active: z.boolean(),
})

export type AttributeValueFormValues = z.infer<typeof attributeValueFormSchema>

export const toAttributeValueForm = (value?: AttributeValue): AttributeValueFormValues => ({
  value: value?.value ?? '',
  active: value?.active ?? true,
})

function linesOf(text: string) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}
