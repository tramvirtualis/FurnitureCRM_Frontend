import { zodResolver } from '@hookform/resolvers/zod'
import dayjs from 'dayjs'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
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
import { parsePrice } from '@/features/products/schemas'
import { getProblemDetail } from '@/lib/apiClient'
import { applyServerErrors } from '@/lib/formErrors'
import { APP_TIMEZONE, formatVND } from '@/lib/format'
import { useRecordPayment } from '../hooks'
import { PAYMENT_METHOD_LABELS } from '../labels'
import {
  emptyPaymentForm,
  paymentFormSchema,
  toPaymentRequest,
  type PaymentFormValues,
} from '../schemas'
import { PAYMENT_METHODS, type OrderPayments, type PaymentType } from '../types'

const FIELDS = ['method', 'amount', 'paidAt', 'reference', 'note'] as const
const ERRORS = {
  PAYMENT_DATE_IN_FUTURE: { field: 'paidAt', message: 'Ngày thu không được ở tương lai' },
} as const
const METHOD_OPTIONS = PAYMENT_METHODS.map((value) => ({
  value,
  label: PAYMENT_METHOD_LABELS[value],
}))

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  type: PaymentType
  summary: OrderPayments
}

// Ghi phiếu thu hoặc phiếu hoàn; số tiền tối đa do backend chặn và nêu rõ
export default function RecordPaymentDialog({ open, onOpenChange, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Nội dung bị gỡ khi đóng nên mỗi lần mở là form trống với khóa chống ghi trùng mới */}
        <PaymentForm onClose={() => onOpenChange(false)} {...rest} />
      </DialogContent>
    </Dialog>
  )
}

function PaymentForm({
  type,
  summary,
  onClose,
}: Omit<Props, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const record = useRecordPayment(summary.orderId)
  // Lưu lại sau lỗi mạng vẫn gửi khóa cũ, nên backend không tạo hai phiếu
  const [idempotencyKey] = useState(() => crypto.randomUUID())
  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors },
  } = useForm<PaymentFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(paymentFormSchema),
    defaultValues: emptyPaymentForm,
  })
  const amount = parsePrice(useWatch({ control, name: 'amount' }))

  const isReceipt = type === 'RECEIPT'
  // Thu tối đa số còn lại, hoàn tối đa số đã thu
  const limit = isReceipt ? summary.remaining : summary.paid

  const onError = (error: unknown) => {
    const problem = getProblemDetail(error)
    // Backend nêu rõ số còn lại hoặc số đã thu lúc lưu
    if (problem?.code === 'PAYMENT_EXCEEDS_BALANCE') {
      setError('amount', { message: problem.detail ?? 'Số tiền vượt mức cho phép' })
      return
    }
    applyServerErrors(error, setError, FIELDS, ERRORS)
  }
  const onSubmit = (values: PaymentFormValues) =>
    record.mutate(
      { body: toPaymentRequest(type, values), idempotencyKey },
      { onSuccess: onClose, onError },
    )

  return (
    <>
      <DialogHeader>
        <DialogTitle>{isReceipt ? 'Ghi phiếu thu' : 'Hoàn tiền cho khách'}</DialogTitle>
        <DialogDescription>
          Đơn {summary.orderCode} · {isReceipt ? 'còn phải thu' : 'đã thu'} {formatVND(limit)}
        </DialogDescription>
      </DialogHeader>

      <form
        id="payment-form"
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-col gap-4"
        noValidate
      >
        <FormField
          id="payment-amount"
          label={isReceipt ? 'Số tiền thu (VND)' : 'Số tiền hoàn (VND)'}
          required
          error={errors.amount?.message}
          hint={amount ? formatVND(amount) : undefined}
        >
          <div className="flex gap-2">
            <Input
              id="payment-amount"
              inputMode="numeric"
              aria-invalid={!!errors.amount}
              {...register('amount')}
            />
            <Button
              type="button"
              variant="outline"
              disabled={limit <= 0}
              onClick={() => setValue('amount', String(limit), { shouldValidate: true })}
            >
              {isReceipt ? 'Thu đủ' : 'Hoàn hết'}
            </Button>
          </div>
        </FormField>
        <FormField id="payment-method" label="Hình thức" required error={errors.method?.message}>
          <Controller
            control={control}
            name="method"
            render={({ field }) => (
              <OptionSelect
                id="payment-method"
                value={field.value}
                onChange={field.onChange}
                options={METHOD_OPTIONS}
              />
            )}
          />
        </FormField>
        <FormField
          id="payment-paid-at"
          label={isReceipt ? 'Thời điểm thu' : 'Thời điểm hoàn'}
          error={errors.paidAt?.message}
          hint="Để trống là lúc lưu phiếu"
        >
          <Input
            id="payment-paid-at"
            type="datetime-local"
            max={dayjs().tz(APP_TIMEZONE).format('YYYY-MM-DDTHH:mm')}
            aria-invalid={!!errors.paidAt}
            {...register('paidAt')}
          />
        </FormField>
        <FormField
          id="payment-reference"
          label="Mã giao dịch"
          error={errors.reference?.message}
          hint="Mã chuyển khoản hoặc số hóa đơn quẹt thẻ, để đối soát"
        >
          <Input
            id="payment-reference"
            aria-invalid={!!errors.reference}
            {...register('reference')}
          />
        </FormField>
        <FormField id="payment-note" label="Ghi chú" error={errors.note?.message}>
          <Textarea id="payment-note" rows={2} aria-invalid={!!errors.note} {...register('note')} />
        </FormField>
        {errors.root && (
          <p role="alert" className="text-destructive text-sm">
            {errors.root.message}
          </p>
        )}
      </form>

      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={record.isPending}>
          Hủy
        </Button>
        <Button type="submit" form="payment-form" disabled={record.isPending}>
          {record.isPending ? 'Đang lưu...' : isReceipt ? 'Lưu phiếu thu' : 'Lưu phiếu hoàn'}
        </Button>
      </DialogFooter>
    </>
  )
}
