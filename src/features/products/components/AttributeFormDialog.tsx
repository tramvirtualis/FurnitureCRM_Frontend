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
import { Textarea } from '@/components/ui/textarea'
import { applyServerErrors } from '@/lib/formErrors'
import {
  attributeFormSchema,
  toAttributeForm,
  toAttributeRequest,
  type AttributeFormValues,
} from '../attributeSchemas'
import { useCreateAttribute, useRenameAttribute } from '../hooks'
import type { ProductAttribute } from '../types'

const FIELDS = ['name', 'values'] as const
const ERRORS = {
  PRODUCT_ATTRIBUTE_EXISTS: { field: 'name', message: 'Đã có thuộc tính tên này.' },
  PRODUCT_ATTRIBUTE_VALUE_EXISTS: { field: 'values', message: 'Có giá trị bị trùng.' },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Có thuộc tính là đổi tên, không có là thêm mới kèm giá trị ban đầu
  attribute?: ProductAttribute
}

export default function AttributeFormDialog({ open, onOpenChange, attribute }: Props) {
  const isEdit = !!attribute
  const createMutation = useCreateAttribute()
  const renameMutation = useRenameAttribute()
  const isPending = createMutation.isPending || renameMutation.isPending

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AttributeFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(attributeFormSchema),
    defaultValues: toAttributeForm(attribute),
  })

  useEffect(() => {
    if (open) reset(toAttributeForm(attribute))
  }, [open, attribute, reset])

  const onError = (error: unknown) => applyServerErrors(error, setError, FIELDS, ERRORS)
  const onSuccess = () => onOpenChange(false)
  const onSubmit = (values: AttributeFormValues) => {
    const body = toAttributeRequest(values)
    if (attribute) renameMutation.mutate({ id: attribute.id, body }, { onSuccess, onError })
    else createMutation.mutate(body, { onSuccess, onError })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Đổi tên thuộc tính' : 'Thêm thuộc tính'}</DialogTitle>
          <DialogDescription>
            Thuộc tính dùng chung cho mọi loại sản phẩm, ví dụ Màu, Kích thước, Chất liệu bọc.
          </DialogDescription>
        </DialogHeader>

        <form
          id="attribute-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField
            id="attribute-name"
            label="Tên thuộc tính"
            required
            error={errors.name?.message}
          >
            <Input id="attribute-name" aria-invalid={!!errors.name} {...register('name')} />
          </FormField>
          {!isEdit && (
            <FormField
              id="attribute-values"
              label="Giá trị ban đầu"
              error={errors.values?.message}
              hint="Mỗi dòng một giá trị, theo thứ tự hiện trong ô chọn"
            >
              <Textarea
                id="attribute-values"
                rows={5}
                placeholder={'Vải bố\nVải nhung\nDa PU'}
                aria-invalid={!!errors.values}
                {...register('values')}
              />
            </FormField>
          )}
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
          <Button type="submit" form="attribute-form" disabled={isPending}>
            {isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm thuộc tính'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
