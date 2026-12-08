import { useState } from 'react'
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
import { Textarea } from '@/components/ui/textarea'
import { getProblemDetail } from '@/lib/apiClient'
import { formatDateTime, formatVND } from '@/lib/format'
import { useVoidPayment } from '../hooks'
import { PAYMENT_TYPE_LABELS } from '../labels'
import type { Payment } from '../types'

type Props = {
  orderId: number
  // null: hộp thoại đóng
  payment: Payment | null
  onClose: () => void
}

// Hủy phiếu ghi sai: phiếu vẫn giữ lại kèm lý do, chỉ không còn tính vào số đã thu
export default function VoidPaymentDialog({ orderId, payment, onClose }: Props) {
  return (
    <Dialog open={payment !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        {payment && <VoidForm orderId={orderId} payment={payment} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}

function VoidForm({ orderId, payment, onClose }: Props & { payment: Payment }) {
  const voidPayment = useVoidPayment(orderId)
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)
  // Backend nêu rõ vì sao không hủy được (ví dụ phiếu thu đã được hoàn một phần)
  const serverError = voidPayment.isError
    ? (getProblemDetail(voidPayment.error)?.detail ?? 'Không hủy được phiếu.')
    : null

  const submit = () => {
    const trimmed = reason.trim()
    if (!trimmed) {
      setError('Vui lòng ghi lý do hủy phiếu')
      return
    }
    if (trimmed.length > 500) {
      setError('Tối đa 500 ký tự')
      return
    }
    setError(null)
    voidPayment.mutate({ paymentId: payment.id, reason: trimmed }, { onSuccess: onClose })
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Hủy phiếu {PAYMENT_TYPE_LABELS[payment.type].toLowerCase()}?</DialogTitle>
        <DialogDescription>
          {formatVND(payment.amount)} · {formatDateTime(payment.paidAt)}. Phiếu vẫn được giữ trong
          lịch sử nhưng không còn tính vào số đã thu. Không hoàn tác được.
        </DialogDescription>
      </DialogHeader>
      <FormField id="void-reason" label="Lý do hủy phiếu" required error={error ?? undefined}>
        <Textarea
          id="void-reason"
          rows={2}
          aria-invalid={!!error}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </FormField>
      {serverError && (
        <p role="alert" className="text-destructive text-sm">
          {serverError}
        </p>
      )}
      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={voidPayment.isPending}>
          Không hủy
        </Button>
        <Button variant="destructive" onClick={submit} disabled={voidPayment.isPending}>
          {voidPayment.isPending ? 'Đang hủy...' : 'Hủy phiếu'}
        </Button>
      </DialogFooter>
    </>
  )
}
