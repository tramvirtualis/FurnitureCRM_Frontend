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
import type { Order } from '../types'

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  order: Order
  onConfirm: (reason: string) => void
  pending: boolean
}

// Hủy đơn phải ghi lý do; đơn đã xác nhận thì hàng đang giữ được trả lại kho
export default function CancelOrderDialog({ open, onOpenChange, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {/* Nội dung bị gỡ khi đóng hộp thoại nên mỗi lần mở lại ô lý do đều trống */}
        <CancelForm onClose={() => onOpenChange(false)} {...rest} />
      </DialogContent>
    </Dialog>
  )
}

function CancelForm({
  order,
  onConfirm,
  pending,
  onClose,
}: Omit<Props, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)

  const submit = () => {
    const trimmed = reason.trim()
    if (!trimmed) {
      setError('Vui lòng ghi lý do hủy')
      return
    }
    if (trimmed.length > 500) {
      setError('Tối đa 500 ký tự')
      return
    }
    onConfirm(trimmed)
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Hủy đơn {order.code}?</DialogTitle>
        <DialogDescription>
          {order.status === 'CONFIRMED'
            ? 'Hàng đang giữ cho đơn sẽ được trả lại kho. Không hoàn tác được.'
            : 'Đơn nháp sẽ chuyển sang đã hủy. Không hoàn tác được.'}
        </DialogDescription>
      </DialogHeader>
      <FormField id="cancel-reason" label="Lý do hủy" required error={error ?? undefined}>
        <Textarea
          id="cancel-reason"
          rows={2}
          aria-invalid={!!error}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </FormField>
      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={pending}>
          Không hủy
        </Button>
        <Button variant="destructive" onClick={submit} disabled={pending}>
          {pending ? 'Đang hủy...' : 'Hủy đơn'}
        </Button>
      </DialogFooter>
    </>
  )
}
