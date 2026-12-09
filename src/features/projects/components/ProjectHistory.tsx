import { ArrowLeft, ArrowRight, Ban, Plus } from 'lucide-react'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { PROJECT_STAGE_LABELS } from '../labels'
import { PIPELINES, type ProjectStage, type ProjectType, type StageChange } from '../types'

// Mô tả một lần chuyển: tạo, tiến, lùi (kèm lý do) hay hủy
function describe(change: StageChange, type: ProjectType) {
  const to = PROJECT_STAGE_LABELS[change.toStage]
  if (change.fromStage === null)
    return { icon: Plus, text: `Tạo dự án ở giai đoạn ${to}`, tone: '' }
  if (change.toStage === 'CANCELLED')
    return { icon: Ban, text: 'Hủy dự án', tone: 'text-destructive' }
  const pipeline: readonly ProjectStage[] = PIPELINES[type]
  const back = pipeline.indexOf(change.toStage) < pipeline.indexOf(change.fromStage)
  return back
    ? { icon: ArrowLeft, text: `Lùi về ${to}`, tone: 'text-warning' }
    : { icon: ArrowRight, text: `Chuyển sang ${to}`, tone: '' }
}

// Dòng thời gian chuyển giai đoạn, mới nhất lên đầu
export default function ProjectHistory({
  history,
  type,
}: {
  history: StageChange[]
  type: ProjectType
}) {
  const newestFirst = [...history].reverse()

  return (
    <ol aria-label="Lịch sử giai đoạn" className="flex flex-col">
      {newestFirst.map((change, index) => {
        const { icon: Icon, text, tone } = describe(change, type)
        return (
          <li key={`${change.changedAt}-${index}`} className="relative flex gap-3 pb-5 last:pb-0">
            {index < newestFirst.length - 1 && (
              <span aria-hidden className="bg-border absolute top-7 bottom-0 left-3.5 w-px" />
            )}
            <span
              aria-hidden
              className={cn(
                'bg-brand-soft text-brand-soft-foreground relative flex size-7 shrink-0 items-center justify-center rounded-full',
                tone,
              )}
            >
              <Icon className="size-3.5" />
            </span>
            <div className="min-w-0 text-sm">
              <p className={cn('font-medium', tone)}>{text}</p>
              <p className="text-muted-foreground text-xs">
                {change.changedByName ?? 'Không rõ'} · {formatDateTime(change.changedAt)}
              </p>
              {change.note && (
                <p className="bg-muted/60 mt-1.5 rounded-md px-2.5 py-1.5 text-sm">{change.note}</p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
