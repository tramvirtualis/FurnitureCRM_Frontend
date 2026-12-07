import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import FormField from '@/components/common/FormField'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { applyServerErrors } from '@/lib/formErrors'
import { formatVND } from '@/lib/format'
import { useAddVariant, useUpdateVariant } from '../hooks'
import { VARIANT_NAME_HINT, VARIANT_NAME_PLACEHOLDER } from '../labels'
import {
  parsePrice,
  toVariantForm,
  toVariantRequest,
  variantFormSchema,
  type VariantFormValues,
} from '../schemas'
import type { ProductVariant } from '../types'

const FIELDS = ['sku', 'name', 'price'] as const
const ERRORS = {
  PRODUCT_SKU_EXISTS: { field: 'sku', message: 'SKU này đã được dùng cho biến thể khác.' },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  productId: number
  // Có biến thể là sửa, không có là thêm mới
  variant?: ProductVariant
}

export default function VariantFormDialog({ open, onOpenChange, productId, variant }: Props) {
  const isEdit = !!variant
  const addMutation = useAddVariant(productId)
  const updateMutation = useUpdateVariant(productId)
  const isPending = addMutation.isPending || updateMutation.isPending

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<VariantFormValues>({
    resolver: zodResolver(variantFormSchema),
    defaultValues: toVariantForm(variant),
  })
  const price = parsePrice(useWatch({ control, name: 'price' }))

  useEffect(() => {
    if (open) reset(toVariantForm(variant))
  }, [open, variant, reset])

  const onError = (error: unknown) => applyServerErrors(error, setError, FIELDS, ERRORS)
  const onSuccess = () => onOpenChange(false)
  const onSubmit = (values: VariantFormValues) => {
    const body = toVariantRequest(values)
    if (variant) updateMutation.mutate({ variantId: variant.id, body }, { onSuccess, onError })
    else addMutation.mutate(body, { onSuccess, onError })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Sửa biến thể' : 'Thêm biến thể'}</DialogTitle>
          <DialogDescription>
            {isEdit ? variant.sku : 'Một phiên bản bán được của sản phẩm, có SKU và giá riêng.'}
          </DialogDescription>
        </DialogHeader>

        <form
          id="variant-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField id="variant-sku" label="SKU" required error={errors.sku?.message}>
            <Input
              id="variant-sku"
              className="uppercase"
              aria-invalid={!!errors.sku}
              {...register('sku')}
            />
          </FormField>
          <FormField
            id="variant-name"
            label="Tên biến thể"
            required
            error={errors.name?.message}
            hint={VARIANT_NAME_HINT}
          >
            <Input
              id="variant-name"
              placeholder={VARIANT_NAME_PLACEHOLDER}
              aria-invalid={!!errors.name}
              {...register('name')}
            />
          </FormField>
          <FormField
            id="variant-price"
            label="Giá (VND)"
            required
            error={errors.price?.message}
            hint={price ? formatVND(price) : undefined}
          >
            <Input
              id="variant-price"
              inputMode="numeric"
              aria-invalid={!!errors.price}
              {...register('price')}
            />
          </FormField>
          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Hủy
          </Button>
          <Button type="submit" form="variant-form" disabled={isPending}>
            {isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm biến thể'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
