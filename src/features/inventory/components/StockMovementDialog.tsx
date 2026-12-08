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
import {
  useAdjustStock,
  useIssueStock,
  useReceiveStock,
  useTransferStock,
  useWarehouseOptions,
} from '../hooks'
import {
  stockFormSchema,
  toAdjustmentRequest,
  toMovementRequest,
  toTransferRequest,
  type StockAction,
  type StockFormValues,
} from '../schemas'
import type { InventoryItem } from '../types'
import VariantPicker from './VariantPicker'

const FIELDS = ['warehouseId', 'toWarehouseId', 'variantId', 'quantity', 'note'] as const
const ERRORS = {
  INVENTORY_INSUFFICIENT: {
    field: 'quantity',
    message: 'Không đủ hàng có thể bán trong kho (đã trừ hàng giữ cho đơn).',
  },
  INVENTORY_NO_CHANGE: {
    field: 'quantity',
    message: 'Số đếm được bằng số trên hệ thống, không cần kiểm kê.',
  },
  INVALID_ADJUSTMENT: {
    field: 'quantity',
    message: 'Số kiểm kê thấp hơn số đang giữ cho đơn chưa giao.',
  },
  SAME_WAREHOUSE: { field: 'toWarehouseId', message: 'Kho đến phải khác kho đi.' },
  WAREHOUSE_INACTIVE: { field: 'warehouseId', message: 'Kho đã ngừng dùng.' },
  INVALID_WAREHOUSE: { field: 'warehouseId', message: 'Kho không tồn tại.' },
  INVALID_VARIANT: { field: 'variantId', message: 'Biến thể không tồn tại hoặc đã ngừng bán.' },
} as const

const TEXT: Record<StockAction, { title: string; description: string; submit: string }> = {
  receipt: {
    title: 'Nhập kho',
    description: 'Ghi hàng mới về kho.',
    submit: 'Nhập kho',
  },
  issue: {
    title: 'Xuất kho',
    description: 'Hư hỏng, trả nhà cung cấp, xuất mẫu...',
    submit: 'Xuất kho',
  },
  adjustment: {
    title: 'Kiểm kê',
    description: 'Nhập số đếm được thực tế; hệ thống ghi phần chênh lệch vào thẻ kho.',
    submit: 'Lưu kiểm kê',
  },
  transfer: {
    title: 'Chuyển kho',
    description: 'Ghi một phiếu xuất ở kho đi và một phiếu nhập ở kho đến.',
    submit: 'Chuyển kho',
  },
}

type Props = {
  // null là đóng hộp thoại
  action: StockAction | null
  onClose: () => void
  // Mở từ một dòng tồn thì cố định kho và biến thể
  item?: InventoryItem
}

const toForm = (action: StockAction, item?: InventoryItem): StockFormValues => ({
  action,
  warehouseId: item ? String(item.warehouseId) : '',
  toWarehouseId: '',
  variantId: item ? String(item.variantId) : '',
  quantity: '',
  note: '',
})

export default function StockMovementDialog({ action, onClose, item }: Props) {
  const current = action ?? 'receipt'
  const receive = useReceiveStock()
  const issue = useIssueStock()
  const adjust = useAdjustStock()
  const transfer = useTransferStock()
  const isPending = receive.isPending || issue.isPending || adjust.isPending || transfer.isPending
  const { data: warehouseOptions = [] } = useWarehouseOptions({ enabled: action !== null })

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<StockFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(stockFormSchema),
    defaultValues: toForm(current, item),
  })

  useEffect(() => {
    if (action) reset(toForm(action, item))
  }, [action, item, reset])

  const onSuccess = () => onClose()
  const onError = (error: unknown) => applyServerErrors(error, setError, FIELDS, ERRORS)
  const onSubmit = (values: StockFormValues) => {
    if (values.action === 'receipt')
      receive.mutate(toMovementRequest(values), { onSuccess, onError })
    if (values.action === 'issue') issue.mutate(toMovementRequest(values), { onSuccess, onError })
    if (values.action === 'adjustment')
      adjust.mutate(toAdjustmentRequest(values), { onSuccess, onError })
    if (values.action === 'transfer')
      transfer.mutate(toTransferRequest(values), { onSuccess, onError })
  }

  const text = TEXT[current]
  const quantityHint = !item
    ? undefined
    : current === 'adjustment'
      ? `Trên hệ thống: ${item.onHand}, đang giữ cho đơn: ${item.reserved}`
      : current === 'receipt'
        ? `Đang có: ${item.onHand}`
        : `Có thể bán: ${item.available}`

  return (
    <Dialog open={action !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>{text.description}</DialogDescription>
        </DialogHeader>

        <form
          id="stock-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          {item ? (
            <div className="bg-muted/50 rounded-md px-3 py-2 text-sm">
              <div className="font-medium">{item.productName ?? 'Biến thể đã xóa'}</div>
              <div className="text-muted-foreground text-xs">
                {item.sku} · {item.variantName} · {item.warehouseName}
              </div>
            </div>
          ) : (
            <FormField
              id="stock-variant"
              label="Sản phẩm"
              required
              error={errors.variantId?.message}
            >
              <Controller
                control={control}
                name="variantId"
                render={({ field }) => (
                  <VariantPicker
                    id="stock-variant"
                    value={field.value}
                    onChange={field.onChange}
                    invalid={!!errors.variantId}
                  />
                )}
              />
            </FormField>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {!item && (
              <FormField
                id="stock-warehouse"
                label={current === 'transfer' ? 'Kho đi' : 'Kho'}
                required
                error={errors.warehouseId?.message}
              >
                <Controller
                  control={control}
                  name="warehouseId"
                  render={({ field }) => (
                    <OptionSelect
                      id="stock-warehouse"
                      value={field.value}
                      onChange={field.onChange}
                      options={warehouseOptions}
                      emptyLabel="Chọn kho"
                    />
                  )}
                />
              </FormField>
            )}
            {current === 'transfer' && (
              <FormField
                id="stock-to-warehouse"
                label="Kho đến"
                required
                error={errors.toWarehouseId?.message}
              >
                <Controller
                  control={control}
                  name="toWarehouseId"
                  render={({ field }) => (
                    <OptionSelect
                      id="stock-to-warehouse"
                      value={field.value}
                      onChange={field.onChange}
                      options={warehouseOptions}
                      emptyLabel="Chọn kho"
                    />
                  )}
                />
              </FormField>
            )}
            <FormField
              id="stock-quantity"
              label={current === 'adjustment' ? 'Số đếm được' : 'Số lượng'}
              required
              error={errors.quantity?.message}
              hint={quantityHint}
            >
              <Input
                id="stock-quantity"
                inputMode="numeric"
                aria-invalid={!!errors.quantity}
                {...register('quantity')}
              />
            </FormField>
          </div>

          <FormField
            id="stock-note"
            label={current === 'issue' || current === 'adjustment' ? 'Lý do' : 'Ghi chú'}
            required={current === 'issue' || current === 'adjustment'}
            error={errors.note?.message}
          >
            <Textarea id="stock-note" rows={2} aria-invalid={!!errors.note} {...register('note')} />
          </FormField>

          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={isPending}>
            Hủy
          </Button>
          <Button type="submit" form="stock-form" disabled={isPending}>
            {isPending ? 'Đang lưu...' : text.submit}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
