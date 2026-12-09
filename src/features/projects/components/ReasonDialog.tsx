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

type Props = {
  open: boolean
  onClose: () => void
  title: string
  description: string
  label: string
  confirmLabel: string
  // Lỗi backend hiện ngay trong hộp thoại (ví dụ dự án vừa bị người khác chuyển giai đoạn)
  error?: string | null
  destructive?: boolean
  pending: boolean
  onConfirm: (reason: string) => void
}

// Hộp thoại bắt buộc ghi lý do: lùi giai đoạn, hủy dự án
export default function ReasonDialog({ open, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md">
        {/* Nội dung bị gỡ khi đóng nên mỗi lần mở lại ô lý do đều trống */}
        <ReasonForm onClose={onClose} {...rest} />
      </DialogContent>
    </Dialog>
  )
}

function ReasonForm({
  title,
  description,
  label,
  confirmLabel,
  error,
  destructive,
  pending,
  onConfirm,
  onClose,
}: Omit<Props, 'open'>) {
  const [reason, setReason] = useState('')
  const [invalid, setInvalid] = useState<string | null>(null)

  const submit = () => {
    const trimmed = reason.trim()
    if (!trimmed) {
      setInvalid(`Vui lòng ghi ${label.toLowerCase()}`)
      return
    }
    if (trimmed.length > 500) {
      setInvalid('Tối đa 500 ký tự')
      return
    }
    setInvalid(null)
    onConfirm(trimmed)
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <FormField id="reason" label={label} required error={invalid ?? undefined}>
        <Textarea
          id="reason"
          rows={3}
          aria-invalid={!!invalid}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </FormField>
      {error && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={pending}>
          Thôi
        </Button>
        <Button
          variant={destructive ? 'destructive' : 'default'}
          onClick={submit}
          disabled={pending}
        >
          {pending ? 'Đang lưu...' : confirmLabel}
        </Button>
      </DialogFooter>
    </>
  )
}
