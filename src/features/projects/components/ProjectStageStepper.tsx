import { Check, X } from 'lucide-react'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { daysInStage, PROJECT_STAGE_LABELS } from '../labels'
import { PIPELINE_STAGES, type Project } from '../types'
import { PROJECT_STAGE_ICONS } from './ProjectStageBadge'

type StepState = 'done' | 'current' | 'upcoming'

/**
 * Bảy giai đoạn theo thứ tự, bước đã qua có dấu tích và ngày vào, bước hiện tại có số ngày đã nằm ở đó.
 * Dự án hủy thì đánh dấu hủy ở giai đoạn đang làm dở lúc hủy.
 */
export default function ProjectStageStepper({ project }: { project: Project }) {
  const cancelled = project.stage === 'CANCELLED'
  // Giai đoạn đang làm: hủy thì lấy giai đoạn ngay trước lúc hủy
  const active = cancelled
    ? (project.history.findLast((change) => change.toStage === 'CANCELLED')?.fromStage ?? 'SURVEY')
    : project.stage
  const activeIndex = PIPELINE_STAGES.indexOf(active as (typeof PIPELINE_STAGES)[number])
  // Lần vào gần nhất của mỗi giai đoạn (lùi rồi tiến lại thì lấy lần sau)
  const enteredAt = (stage: string) =>
    project.history.findLast((change) => change.toStage === stage)?.changedAt ?? null

  return (
    <ol aria-label="Giai đoạn dự án" className="flex gap-1 overflow-x-auto pb-1">
      {PIPELINE_STAGES.map((stage, index) => {
        const state: StepState =
          index < activeIndex || (stage === 'HANDOVER' && project.stage === 'HANDOVER')
            ? 'done'
            : index === activeIndex
              ? 'current'
              : 'upcoming'
        const Icon = PROJECT_STAGE_ICONS[stage]
        const at = enteredAt(stage)
        const isCancelPoint = cancelled && index === activeIndex
        return (
          <li
            key={stage}
            aria-current={state === 'current' && !cancelled ? 'step' : undefined}
            className="relative flex min-w-28 flex-1 flex-col items-center gap-1.5 text-center"
          >
            {index < PIPELINE_STAGES.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  'absolute top-4 left-[calc(50%+1.25rem)] h-0.5 w-[calc(100%-2.5rem+0.25rem)] rounded-full',
                  index < activeIndex ? 'bg-primary' : 'bg-border',
                )}
              />
            )}
            <span
              aria-hidden
              className={cn(
                'relative flex size-8 items-center justify-center rounded-full',
                isCancelPoint
                  ? 'bg-destructive/10 text-destructive'
                  : state === 'done'
                    ? 'bg-primary text-primary-foreground'
                    : state === 'current'
                      ? 'bg-card text-primary ring-primary ring-2 ring-inset'
                      : 'bg-muted text-muted-foreground',
              )}
            >
              {isCancelPoint ? (
                <X className="size-4" />
              ) : state === 'done' ? (
                <Check className="size-4" />
              ) : (
                <Icon className="size-4" />
              )}
            </span>
            <span
              className={cn(
                'text-xs font-medium',
                state === 'upcoming' && 'text-muted-foreground',
                isCancelPoint && 'text-destructive',
              )}
            >
              {PROJECT_STAGE_LABELS[stage]}
            </span>
            <span className="text-muted-foreground text-[11px] tabular-nums">
              {isCancelPoint
                ? 'Dừng ở đây'
                : state === 'current'
                  ? `${daysInStage(project)} ngày`
                  : state === 'done' && at
                    ? formatDateTime(at, 'DD/MM')
                    : ''}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
