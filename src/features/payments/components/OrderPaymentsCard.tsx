import { HandCoins, Undo2 } from 'lucide-react'
import { useState } from 'react'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useCurrentUser } from '@/features/auth'
import { formatDateTime, formatVND } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useOrderPayments } from '../hooks'
import { canVoidPayment, PAYMENT_METHOD_LABELS, PAYMENT_TYPE_LABELS } from '../labels'
import type { OrderPayments, Payment, PaymentType } from '../types'
import PaymentStatusBadge from './PaymentStatusBadge'
import RecordPaymentDialog from './RecordPaymentDialog'
import VoidPaymentDialog from './VoidPaymentDialog'

// Tình hình thu tiền của đơn và các phiếu; mọi con số do backend tính
export default function OrderPaymentsCard({ orderId }: { orderId: number }) {
  const { data, isPending, isError, refetch } = useOrderPayments(orderId)

  return (
    <Card>
      {isPending ? (
        <LoadingState label="Đang tải thanh toán..." />
      ) : isError ? (
        <ErrorState message="Không tải được thanh toán." onRetry={() => void refetch()} />
      ) : (
        <PaymentsContent summary={data} />
      )}
    </Card>
  )
}

function PaymentsContent({ summary }: { summary: OrderPayments }) {
  const { data: currentUser } = useCurrentUser()
  const canVoid = canVoidPayment(currentUser?.role)
  const [recording, setRecording] = useState<PaymentType | null>(null)
  const [voiding, setVoiding] = useState<Payment | null>(null)

  const { orderStatus, total, paid, remaining, status } = summary
  const canReceive = (orderStatus === 'CONFIRMED' || orderStatus === 'DELIVERED') && remaining > 0
  const canRefund = paid > 0
  const percent = total > 0 ? Math.min(100, Math.round((paid / total) * 100)) : 0

  return (
    <>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Thanh toán
          <PaymentStatusBadge status={status} />
        </CardTitle>
        <CardDescription>{describe(summary)}</CardDescription>
        <CardAction className="flex flex-wrap gap-2">
          {canRefund && (
            <Button variant="outline" size="sm" onClick={() => setRecording('REFUND')}>
              <Undo2 />
              Hoàn tiền
            </Button>
          )}
          {canReceive && (
            <Button size="sm" onClick={() => setRecording('RECEIPT')}>
              <HandCoins />
              Ghi phiếu thu
            </Button>
          )}
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <dl className="grid grid-cols-3 gap-4">
            <Amount label="Tổng tiền" value={total} />
            <Amount label="Đã thu" value={paid} />
            <Amount
              label={status === 'REFUND_DUE' ? 'Cần hoàn' : 'Còn phải thu'}
              value={status === 'REFUND_DUE' ? paid : remaining}
              emphasis={status === 'REFUND_DUE' || remaining > 0}
            />
          </dl>
          {orderStatus !== 'CANCELLED' && (
            <div className="flex items-center gap-3">
              {/* Rãnh là bậc nhạt của cùng màu với phần đã thu; thu đủ thì chuyển màu thành công */}
              <div
                role="progressbar"
                aria-label="Tỷ lệ đã thu"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                className={cn(
                  'h-2 flex-1 overflow-hidden rounded-full',
                  status === 'PAID' ? 'bg-success/15' : 'bg-primary/15',
                )}
              >
                <div
                  className={cn(
                    'h-full rounded-full transition-[width] duration-500',
                    status === 'PAID' ? 'bg-success' : 'bg-primary',
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
              <span className="text-muted-foreground w-10 text-right text-xs font-medium tabular-nums">
                {percent}%
              </span>
            </div>
          )}
        </div>

        {summary.payments.length === 0 ? (
          <p className="text-muted-foreground text-sm">Chưa có phiếu thu nào.</p>
        ) : (
          <PaymentTable payments={summary.payments} onVoid={canVoid ? setVoiding : undefined} />
        )}
      </CardContent>

      <RecordPaymentDialog
        open={recording !== null}
        onOpenChange={(open) => !open && setRecording(null)}
        type={recording ?? 'RECEIPT'}
        summary={summary}
      />
      <VoidPaymentDialog
        orderId={summary.orderId}
        payment={voiding}
        onClose={() => setVoiding(null)}
      />
    </>
  )
}

// Một câu nói rõ bước tiếp theo theo trạng thái đơn và tiền
function describe({ orderStatus, status, paid, remaining }: OrderPayments): string {
  if (orderStatus === 'DRAFT') return 'Xác nhận đơn rồi mới thu tiền được.'
  if (status === 'REFUND_DUE') return `Đơn đã hủy, cần hoàn ${formatVND(paid)} cho khách.`
  if (orderStatus === 'CANCELLED') return 'Đơn đã hủy, không còn khoản nào phải thu.'
  if (status === 'PAID') return 'Khách đã thanh toán đủ.'
  return `Khách còn phải trả ${formatVND(remaining)}.`
}

function Amount({ label, value, emphasis }: { label: string; value: number; emphasis?: boolean }) {
  return (
    <div>
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className={cn('mt-0.5 tabular-nums', emphasis && 'font-semibold')}>{formatVND(value)}</dd>
    </div>
  )
}

function PaymentTable({
  payments,
  onVoid,
}: {
  payments: Payment[]
  // Không có là người xem không được hủy phiếu
  onVoid?: (payment: Payment) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Thời điểm</TableHead>
          <TableHead>Loại</TableHead>
          <TableHead>Hình thức</TableHead>
          <TableHead>Mã giao dịch, ghi chú</TableHead>
          <TableHead>Người ghi</TableHead>
          <TableHead className="text-right">Số tiền</TableHead>
          {onVoid && <TableHead className="w-0" />}
        </TableRow>
      </TableHeader>
      <TableBody>
        {payments.map((payment) => (
          <TableRow key={payment.id} className={cn(payment.voided && 'text-muted-foreground')}>
            <TableCell className="tabular-nums">{formatDateTime(payment.paidAt)}</TableCell>
            <TableCell>{PAYMENT_TYPE_LABELS[payment.type]}</TableCell>
            <TableCell>{PAYMENT_METHOD_LABELS[payment.method]}</TableCell>
            <TableCell className="whitespace-normal">
              {payment.reference && <div className="font-mono text-xs">{payment.reference}</div>}
              {payment.note && <div className="text-sm">{payment.note}</div>}
              {payment.voided && (
                <div className="text-destructive text-xs">
                  Đã hủy: {payment.voidReason} · {payment.voidedByName} ·{' '}
                  {formatDateTime(payment.voidedAt)}
                </div>
              )}
            </TableCell>
            <TableCell>{payment.createdByName}</TableCell>
            <TableCell className={cn('text-right tabular-nums', payment.voided && 'line-through')}>
              {payment.type === 'REFUND' ? '-' : ''}
              {formatVND(payment.amount)}
            </TableCell>
            {onVoid && (
              <TableCell>
                {!payment.voided && (
                  <Button variant="ghost" size="sm" onClick={() => onVoid(payment)}>
                    Hủy phiếu
                  </Button>
                )}
              </TableCell>
            )}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
