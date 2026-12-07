import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { useEffect } from 'react'
import { Controller, useFieldArray, useForm, useWatch, type Path } from 'react-hook-form'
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
import { formatVND } from '@/lib/format'
import { useCreateProduct } from '../hooks'
import { CATEGORY_LABELS, VARIANT_NAME_HINT, VARIANT_NAME_PLACEHOLDER } from '../labels'
import {
  createProductSchema,
  emptyProductForm,
  emptyVariantForm,
  parsePrice,
  toCreateProductRequest,
  type CreateProductFormValues,
} from '../schemas'
import { PRODUCT_CATEGORIES, type Product } from '../types'

const CATEGORY_OPTIONS = PRODUCT_CATEGORIES.map((value) => ({
  value,
  label: CATEGORY_LABELS[value],
}))

// Tên trường để gắn lỗi theo từng ô, kể cả từng dòng biến thể
const fieldsFor = (variantCount: number): Path<CreateProductFormValues>[] => [
  'name',
  'category',
  'description',
  'variants',
  ...Array.from({ length: variantCount }, (_, i) => [
    `variants.${i}.sku` as const,
    `variants.${i}.name` as const,
    `variants.${i}.price` as const,
  ]).flat(),
]

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSaved?: (product: Product) => void
}

// Thêm sản phẩm kèm các biến thể. Sửa sản phẩm có sẵn dùng ProductInfoDialog và VariantFormDialog
export default function ProductFormDialog({ open, onOpenChange, onSaved }: Props) {
  const mutation = useCreateProduct()
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateProductFormValues>({
    resolver: zodResolver(createProductSchema),
    defaultValues: emptyProductForm,
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'variants' })
  const variants = useWatch({ control, name: 'variants' })

  useEffect(() => {
    if (open) reset(emptyProductForm)
  }, [open, reset])

  const onSubmit = (values: CreateProductFormValues) =>
    mutation.mutate(toCreateProductRequest(values), {
      onSuccess: (saved) => {
        onOpenChange(false)
        onSaved?.(saved)
      },
      // Trùng SKU với sản phẩm khác: backend nêu đúng SKU trong thông báo, hiện chung ở cuối form
      onError: (error) => applyServerErrors(error, setError, fieldsFor(values.variants.length)),
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Thêm sản phẩm</DialogTitle>
          <DialogDescription>
            Mỗi biến thể là một phiên bản bán được (màu, kích thước...) có SKU và giá riêng.
          </DialogDescription>
        </DialogHeader>

        <form
          id="product-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex max-h-[65vh] flex-col gap-4 overflow-y-auto pr-1"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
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
          </div>
          <FormField id="product-description" label="Mô tả" error={errors.description?.message}>
            <Textarea
              id="product-description"
              rows={2}
              aria-invalid={!!errors.description}
              {...register('description')}
            />
          </FormField>

          <fieldset className="flex flex-col gap-3">
            <legend className="mb-2 text-sm font-medium">Biến thể</legend>
            {fields.map((field, index) => {
              const rowErrors = errors.variants?.[index]
              const price = parsePrice(variants[index]?.price ?? '')
              return (
                <div
                  key={field.id}
                  className="grid items-start gap-3 rounded-md border p-3 sm:grid-cols-[9rem_1fr_9rem_auto]"
                >
                  <FormField
                    id={`variant-${index}-sku`}
                    label="SKU"
                    required
                    error={rowErrors?.sku?.message}
                  >
                    <Input
                      id={`variant-${index}-sku`}
                      className="uppercase"
                      aria-invalid={!!rowErrors?.sku}
                      {...register(`variants.${index}.sku`)}
                    />
                  </FormField>
                  <FormField
                    id={`variant-${index}-name`}
                    label="Tên biến thể"
                    required
                    error={rowErrors?.name?.message}
                    hint={VARIANT_NAME_HINT}
                  >
                    <Input
                      id={`variant-${index}-name`}
                      placeholder={VARIANT_NAME_PLACEHOLDER}
                      aria-invalid={!!rowErrors?.name}
                      {...register(`variants.${index}.name`)}
                    />
                  </FormField>
                  <FormField
                    id={`variant-${index}-price`}
                    label="Giá (VND)"
                    required
                    error={rowErrors?.price?.message}
                    hint={price ? formatVND(price) : undefined}
                  >
                    <Input
                      id={`variant-${index}-price`}
                      inputMode="numeric"
                      aria-invalid={!!rowErrors?.price}
                      {...register(`variants.${index}.price`)}
                    />
                  </FormField>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="sm:mt-6"
                    aria-label={`Bỏ biến thể ${index + 1}`}
                    disabled={fields.length === 1}
                    onClick={() => remove(index)}
                  >
                    <Trash2 />
                  </Button>
                </div>
              )
            })}
            {errors.variants?.root && (
              <p className="text-destructive text-sm">{errors.variants.root.message}</p>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => append(emptyVariantForm)}
            >
              <Plus />
              Thêm biến thể
            </Button>
          </fieldset>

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
          <Button type="submit" form="product-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : 'Thêm sản phẩm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
