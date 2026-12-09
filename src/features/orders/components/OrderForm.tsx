import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { Controller, useFieldArray, useForm, useWatch, type Path } from 'react-hook-form'
import FormField from '@/components/common/FormField'
import OptionSelect from '@/components/common/OptionSelect'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useWarehouseOptions, VariantPicker } from '@/features/inventory'
import { STORE_ERRORS, useStoreOptions, withCurrentStore } from '@/features/stores'
import { parsePrice } from '@/features/products/schemas'
import { applyServerErrors } from '@/lib/formErrors'
import { formatVND } from '@/lib/format'
import { emptyLine, orderFormSchema, toOrderRequest, type OrderFormValues } from '../schemas'
import type { OrderRequest } from '../types'
import { CustomerPicker } from '@/features/customers'

const ERRORS = {
  ...STORE_ERRORS,
  INVALID_CUSTOMER: {
    field: 'customerId',
    message: 'Khách hàng không tồn tại hoặc không thuộc phạm vi của bạn.',
  },
} as const

// Tên trường để gắn lỗi theo từng ô, kể cả từng dòng hàng
const fieldsFor = (lineCount: number): Path<OrderFormValues>[] => [
  'customerId',
  'storeId',
  'discount',
  'note',
  'lines',
  ...Array.from({ length: lineCount }, (_, i) => [
    `lines.${i}.variantId` as const,
    `lines.${i}.warehouseId` as const,
    `lines.${i}.quantity` as const,
    `lines.${i}.discount` as const,
  ]).flat(),
]

type Props = {
  defaultValues: OrderFormValues
  submitLabel: string
  pending: boolean
  // Gọi API; lỗi trả về (reject) được gắn vào form. Không gửi giá, tiền do backend tính
  onSubmit: (body: OrderRequest, onError: (error: unknown) => void) => void
  onCancel: () => void
  // Sửa đơn: chi nhánh đang gắn, có thể đã ngừng hoạt động
  currentStore?: { id: number; name: string | null }
}

// Form tạo và sửa đơn nháp
export default function OrderForm({
  defaultValues,
  submitLabel,
  pending,
  onSubmit,
  onCancel,
  currentStore,
}: Props) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
  } = useForm<OrderFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(orderFormSchema),
    defaultValues,
  })
  const { fields, append, remove } = useFieldArray({ control, name: 'lines' })
  const lines = useWatch({ control, name: 'lines' })
  const customerLabel = useWatch({ control, name: 'customerLabel' })
  const discount = parsePrice(useWatch({ control, name: 'discount' }))
  const { data: warehouseOptions = [] } = useWarehouseOptions()
  const { data: stores = [] } = useStoreOptions()
  const storeOptions = withCurrentStore(stores, currentStore?.id, currentStore?.name)

  const submit = (values: OrderFormValues) =>
    onSubmit(toOrderRequest(values), (error) =>
      // Lỗi giảm giá, biến thể, kho từ backend có thông báo nêu rõ dòng nào; hiện chung ở cuối form
      applyServerErrors(error, setError, fieldsFor(values.lines.length), ERRORS),
    )

  return (
    <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle>Khách hàng</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-[1fr_16rem]">
            <FormField
              id="order-customer"
              label="Khách hàng"
              required
              error={errors.customerId?.message}
            >
              <Controller
                control={control}
                name="customerId"
                render={({ field }) => (
                  <CustomerPicker
                    id="order-customer"
                    value={field.value}
                    label={customerLabel}
                    invalid={!!errors.customerId}
                    onChange={(customer) => {
                      field.onChange(customer.id)
                      setValue('customerLabel', customer.label)
                    }}
                  />
                )}
              />
            </FormField>
            <FormField id="order-store" label="Chi nhánh bán" error={errors.storeId?.message}>
              <Controller
                control={control}
                name="storeId"
                render={({ field }) => (
                  <OptionSelect
                    id="order-store"
                    value={field.value}
                    onChange={field.onChange}
                    options={storeOptions}
                    emptyLabel={currentStore ? undefined : 'Theo nhóm của sale phụ trách'}
                  />
                )}
              />
            </FormField>
          </div>
          <FormField id="order-note" label="Ghi chú" error={errors.note?.message}>
            <Textarea
              id="order-note"
              rows={2}
              placeholder="Địa chỉ, giờ giao, yêu cầu của khách..."
              aria-invalid={!!errors.note}
              {...register('note')}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Dòng hàng</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {fields.map((field, index) => {
            const rowErrors = errors.lines?.[index]
            const lineDiscount = parsePrice(lines[index]?.discount ?? '')
            return (
              <div
                key={field.id}
                className="grid items-start gap-3 rounded-md border p-3 lg:grid-cols-[1fr_11rem_6rem_9rem_auto]"
              >
                <FormField
                  id={`line-${index}-variant`}
                  label="Sản phẩm"
                  required
                  error={rowErrors?.variantId?.message}
                >
                  <Controller
                    control={control}
                    name={`lines.${index}.variantId`}
                    render={({ field: variantField }) => (
                      <VariantPicker
                        id={`line-${index}-variant`}
                        value={variantField.value}
                        onChange={variantField.onChange}
                        selectedLabel={lines[index]?.variantLabel || undefined}
                        invalid={!!rowErrors?.variantId}
                      />
                    )}
                  />
                </FormField>
                <FormField
                  id={`line-${index}-warehouse`}
                  label="Kho xuất"
                  required
                  error={rowErrors?.warehouseId?.message}
                >
                  <Controller
                    control={control}
                    name={`lines.${index}.warehouseId`}
                    render={({ field: warehouseField }) => (
                      <OptionSelect
                        id={`line-${index}-warehouse`}
                        value={warehouseField.value}
                        onChange={warehouseField.onChange}
                        options={warehouseOptions}
                        emptyLabel="Chọn kho"
                      />
                    )}
                  />
                </FormField>
                <FormField
                  id={`line-${index}-quantity`}
                  label="Số lượng"
                  required
                  error={rowErrors?.quantity?.message}
                >
                  <Input
                    id={`line-${index}-quantity`}
                    inputMode="numeric"
                    aria-invalid={!!rowErrors?.quantity}
                    {...register(`lines.${index}.quantity`)}
                  />
                </FormField>
                <FormField
                  id={`line-${index}-discount`}
                  label="Giảm giá dòng"
                  error={rowErrors?.discount?.message}
                  hint={lineDiscount ? formatVND(lineDiscount) : undefined}
                >
                  <Input
                    id={`line-${index}-discount`}
                    inputMode="numeric"
                    placeholder="0"
                    aria-invalid={!!rowErrors?.discount}
                    {...register(`lines.${index}.discount`)}
                  />
                </FormField>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="lg:mt-6"
                  aria-label={`Bỏ dòng ${index + 1}`}
                  disabled={fields.length === 1}
                  onClick={() => remove(index)}
                >
                  <Trash2 />
                </Button>
              </div>
            )
          })}
          {errors.lines?.root && (
            <p className="text-destructive text-sm">{errors.lines.root.message}</p>
          )}
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="self-start"
            // Dòng mới lấy kho của dòng cuối: đơn thường xuất cùng một kho
            onClick={() =>
              append({ ...emptyLine, warehouseId: lines[lines.length - 1]?.warehouseId ?? '' })
            }
          >
            <Plus />
            Thêm dòng
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="sm:w-56">
            <FormField
              id="order-discount"
              label="Giảm giá trên đơn (VND)"
              error={errors.discount?.message}
              hint={discount ? formatVND(discount) : undefined}
            >
              <Input
                id="order-discount"
                inputMode="numeric"
                placeholder="0"
                aria-invalid={!!errors.discount}
                {...register('discount')}
              />
            </FormField>
          </div>
          <p className="text-muted-foreground text-sm sm:max-w-xs sm:text-right">
            Giá lấy theo giá bán hiện tại của từng biến thể. Tổng tiền được tính khi lưu đơn.
          </p>
        </CardContent>
      </Card>

      {errors.root && (
        <p role="alert" className="text-destructive text-sm">
          {errors.root.message}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={pending}>
          Hủy
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? 'Đang lưu...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}
