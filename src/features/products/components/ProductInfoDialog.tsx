import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import FormField from '@/components/common/FormField'
import OptionSelect from '@/components/common/OptionSelect'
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
import { Textarea } from '@/components/ui/textarea'
import { applyServerErrors } from '@/lib/formErrors'
import { useUpdateProduct } from '../hooks'
import { CATEGORY_LABELS } from '../labels'
import {
  productInfoSchema,
  toProductInfoForm,
  toUpdateProductRequest,
  type ProductInfoFormValues,
} from '../schemas'
import { PRODUCT_CATEGORIES, type Product } from '../types'
import ProductSpecsFields from './ProductSpecsFields'

const FIELDS = [
  'name',
  'category',
  'description',
  'widthCm',
  'depthCm',
  'heightCm',
  'material',
  'warrantyMonths',
] as const
const CATEGORY_OPTIONS = PRODUCT_CATEGORIES.map((value) => ({
  value,
  label: CATEGORY_LABELS[value],
}))

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  product: Product
  // id của ô cần đặt con trỏ khi mở (bấm "Thêm" ở thước hồ sơ đầy đủ); không có thì ô đầu tiên
  focusId?: string
}

// Sửa tên, loại, mô tả, thông số. Biến thể sửa riêng từng dòng ở trang chi tiết.
// Đổi loại mà biến thể không khớp bộ thuộc tính của loại mới thì backend từ chối, thông báo hiện ở cuối form
export default function ProductInfoDialog({ open, onOpenChange, product, focusId }: Props) {
  const mutation = useUpdateProduct(product.id)
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ProductInfoFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(productInfoSchema),
    defaultValues: toProductInfoForm(product),
  })

  useEffect(() => {
    if (open) reset(toProductInfoForm(product))
  }, [open, product, reset])

  const onSubmit = (values: ProductInfoFormValues) =>
    mutation.mutate(toUpdateProductRequest(values), {
      onSuccess: () => onOpenChange(false),
      onError: (error) => applyServerErrors(error, setError, FIELDS),
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-xl"
        onOpenAutoFocus={(event) => {
          const target = focusId ? document.getElementById(focusId) : null
          if (target) {
            event.preventDefault()
            target.focus()
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>Sửa sản phẩm</DialogTitle>
          <DialogDescription>{product.name}</DialogDescription>
        </DialogHeader>

        <form
          id="product-info-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField id="product-name" label="Tên sản phẩm" required error={errors.name?.message}>
            <Input id="product-name" aria-invalid={!!errors.name} {...register('name')} />
          </FormField>
          <FormField id="product-category" label="Loại" required>
            <Controller
              control={control}
              name="category"
              render={({ field }) => (
                <OptionSelect
                  id="product-category"
                  value={field.value}
                  onChange={field.onChange}
                  options={CATEGORY_OPTIONS}
                />
              )}
            />
          </FormField>
          <FormField id="product-description" label="Mô tả" error={errors.description?.message}>
            <Textarea
              id="product-description"
              rows={3}
              aria-invalid={!!errors.description}
              {...register('description')}
            />
          </FormField>
          <ProductSpecsFields register={register} errors={errors} />
          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
        </form>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Hủy
          </Button>
          <Button type="submit" form="product-info-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
