import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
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
import {
  attributeValueFormSchema,
  toAttributeValueForm,
  type AttributeValueFormValues,
} from '../attributeSchemas'
import { useSaveAttributeValue } from '../hooks'
import type { AttributeValue, ProductAttribute } from '../types'

const FIELDS = ['value'] as const
const ERRORS = {
  PRODUCT_ATTRIBUTE_VALUE_EXISTS: { field: 'value', message: 'Thuộc tính đã có giá trị này.' },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  attribute: ProductAttribute
  // Có giá trị là sửa, không có là thêm vào cuối danh sách
  value?: AttributeValue
  // Có thì hiện nút xóa giá trị khi sửa
  onDelete?: () => void
}

export default function AttributeValueDialog({
  open,
  onOpenChange,
  attribute,
  value,
  onDelete,
}: Props) {
  const isEdit = !!value
  const mutation = useSaveAttributeValue(attribute.id)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AttributeValueFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(attributeValueFormSchema),
    defaultValues: toAttributeValueForm(value),
  })

  useEffect(() => {
    if (open) reset(toAttributeValueForm(value))
  }, [open, value, reset])

  const onSubmit = (values: AttributeValueFormValues) =>
    mutation.mutate(
      { valueId: value?.id, body: values },
      {
        onSuccess: () => onOpenChange(false),
        onError: (error) => applyServerErrors(error, setError, FIELDS, ERRORS),
      },
    )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Sửa giá trị' : 'Thêm giá trị'}</DialogTitle>
          <DialogDescription>
            {attribute.name}
            {isEdit && '. Đổi tên thì tên các biến thể đang dùng giá trị này được ghép lại.'}
          </DialogDescription>
        </DialogHeader>

        <form
          id="attribute-value-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField id="attribute-value" label="Giá trị" required error={errors.value?.message}>
            <Input id="attribute-value" aria-invalid={!!errors.value} {...register('value')} />
          </FormField>
          {isEdit && (
            <label className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-0.5 size-4" {...register('active')} />
              <span>
                Đang dùng
                <span className="text-muted-foreground block text-xs">
                  Bỏ chọn thì biến thể mới không chọn được giá trị này; biến thể đang có vẫn giữ.
                </span>
              </span>
            </label>
          )}
          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
        </form>

        <DialogFooter>
          {onDelete && (
            <Button
              variant="ghost"
              className="text-destructive sm:mr-auto"
              onClick={onDelete}
              disabled={mutation.isPending}
            >
              Xóa giá trị
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Hủy
          </Button>
          <Button type="submit" form="attribute-value-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm giá trị'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
