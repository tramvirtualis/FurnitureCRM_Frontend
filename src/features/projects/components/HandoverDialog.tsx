import dayjs from 'dayjs'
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
import { Input } from '@/components/ui/input'
import { DEFAULT_WARRANTY_MONTHS } from '../labels'

type Props = {
  open: boolean
  onClose: () => void
  error?: string | null
  pending: boolean
  // Ngày "2027-12-31"
  onConfirm: (warrantyUntil: string) => void
}

// Bàn giao thi công: chốt hạn bảo hành, điền sẵn 12 tháng từ hôm nay
export default function HandoverDialog({ open, onClose, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-md">
        {/* Gỡ khi đóng nên mỗi lần mở lại đều điền sẵn hạn mặc định */}
        <HandoverForm onClose={onClose} {...rest} />
      </DialogContent>
    </Dialog>
  )
}

function HandoverForm({ error, pending, onConfirm, onClose }: Omit<Props, 'open'>) {
  const today = dayjs().format('YYYY-MM-DD')
  const [date, setDate] = useState(
    dayjs().add(DEFAULT_WARRANTY_MONTHS, 'month').format('YYYY-MM-DD'),
  )
  const [invalid, setInvalid] = useState<string | null>(null)

  const submit = () => {
    if (!date) {
      setInvalid('Vui lòng chọn hạn bảo hành')
      return
    }
    if (date < today) {
      setInvalid('Hạn bảo hành không được trước hôm nay')
      return
    }
    setInvalid(null)
    onConfirm(date)
  }

  return (
    <>
      <DialogHeader>
        <DialogTitle>Bàn giao cho khách?</DialogTitle>
        <DialogDescription>
          Khách đã nghiệm thu xong. Sau khi bàn giao, dự án đóng lại và bắt đầu tính bảo hành.
        </DialogDescription>
      </DialogHeader>
      <FormField
        id="warranty-until"
        label="Bảo hành đến ngày"
        required
        error={invalid ?? undefined}
        hint={`Mặc định ${DEFAULT_WARRANTY_MONTHS} tháng từ hôm nay`}
      >
        <Input
          id="warranty-until"
          type="date"
          min={today}
          aria-invalid={!!invalid}
          value={date}
          onChange={(event) => setDate(event.target.value)}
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
        <Button onClick={submit} disabled={pending}>
          {pending ? 'Đang lưu...' : 'Bàn giao'}
        </Button>
      </DialogFooter>
    </>
  )
}
