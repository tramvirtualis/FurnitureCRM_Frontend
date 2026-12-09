import { CircleCheck, CircleDashed, MessageSquareWarning, PencilLine } from 'lucide-react'
import { useState } from 'react'
import StatusBadge, { type StatusStyle } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { getProblemDetail } from '@/lib/apiClient'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useRecordMilestone } from '../hooks'
import { MILESTONE_LABELS } from '../labels'
import type { DesignMilestone, DesignMilestoneState, Project } from '../types'
import ReasonDialog from './ReasonDialog'

const APPROVED: StatusStyle = { label: 'Khách đã duyệt', tone: 'success', icon: CircleCheck }
const REVISING: StatusStyle = { label: 'Đang sửa', tone: 'warning', icon: PencilLine }
const WAITING: StatusStyle = { label: 'Chờ khách duyệt', tone: 'muted', icon: CircleDashed }

const styleOf = (state: DesignMilestoneState) =>
  state.approved ? APPROVED : state.revisionCount > 0 ? REVISING : WAITING

type Props = {
  project: Project
  // Ghi duyệt, yêu cầu sửa: chỉ khi dự án đang ở giai đoạn thiết kế
  editable: boolean
}

/**
 * Ba mốc khách duyệt trong giai đoạn thiết kế (2D, 3D, hồ sơ kỹ thuật), theo đúng thứ tự làm.
 * Thước chỉ đếm mốc khách đã duyệt thật; khách đòi sửa mốc đã duyệt thì mốc quay về chưa duyệt.
 */
export default function DesignMilestones({ project, editable }: Props) {
  const record = useRecordMilestone()
  const [revising, setRevising] = useState<DesignMilestone | null>(null)
  const approved = project.milestones.filter((state) => state.approved).length
  const total = project.milestones.length
  const percent = Math.round((approved / total) * 100)
  const errorText = record.isError
    ? (getProblemDetail(record.error)?.detail ?? 'Không ghi được, thử lại sau.')
    : null

  const approve = (milestone: DesignMilestone) => {
    record.reset()
    record.mutate({ id: project.id, milestone, action: 'approve' })
  }

  return (
    <section aria-label="Duyệt thiết kế" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span>
            {approved === total
              ? 'Khách đã duyệt đủ thiết kế'
              : `Còn ${total - approved} mốc chờ khách duyệt`}
          </span>
          <span className="text-muted-foreground tabular-nums">
            {approved}/{total} mốc
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Số mốc thiết kế khách đã duyệt"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-valuetext={`${approved} trên ${total} mốc`}
          className={cn(
            'h-2 overflow-hidden rounded-full',
            approved === total ? 'bg-success/15' : 'bg-primary/15',
          )}
        >
          <div
            className={cn(
              'h-full rounded-full transition-[width] duration-500',
              approved === total ? 'bg-success' : 'bg-primary',
            )}
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <ol className="flex flex-col divide-y">
        {project.milestones.map((state, index) => (
          <li
            key={state.milestone}
            className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
          >
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <span
                aria-hidden
                className="bg-muted text-muted-foreground flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold tabular-nums"
              >
                {index + 1}
              </span>
              <div className="min-w-0">
                <p className="font-medium">{MILESTONE_LABELS[state.milestone]}</p>
                <div className="text-muted-foreground mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                  <StatusBadge style={styleOf(state)} />
                  {state.approved && state.approvedAt && (
                    <span>
                      {state.approvedByName ?? 'Không rõ'} ghi ·{' '}
                      {formatDateTime(state.approvedAt, 'DD/MM/YYYY')}
                    </span>
                  )}
                  {state.revisionCount > 0 && <span>Đã sửa {state.revisionCount} lần</span>}
                </div>
              </div>
            </div>
            {editable && (
              <div className="flex gap-2 pl-9 sm:pl-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    record.reset()
                    setRevising(state.milestone)
                  }}
                >
                  Khách muốn sửa
                </Button>
                {!state.approved && (
                  <Button
                    size="sm"
                    disabled={record.isPending}
                    onClick={() => approve(state.milestone)}
                  >
                    Khách duyệt
                  </Button>
                )}
              </div>
            )}
          </li>
        ))}
      </ol>

      {errorText && !revising && (
        <p role="alert" className="text-destructive text-sm">
          {errorText}
        </p>
      )}

      {project.milestoneHistory.length > 0 && (
        <div className="flex flex-col gap-2">
          <h3 className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Nhật ký duyệt
          </h3>
          <ol aria-label="Nhật ký duyệt thiết kế" className="flex flex-col gap-2">
            {[...project.milestoneHistory].reverse().map((event, index) => (
              <li key={`${event.createdAt}-${index}`} className="flex gap-2.5 text-sm">
                {event.type === 'APPROVED' ? (
                  <CircleCheck className="text-success mt-0.5 size-4 shrink-0" aria-hidden />
                ) : (
                  <MessageSquareWarning
                    className="text-warning mt-0.5 size-4 shrink-0"
                    aria-hidden
                  />
                )}
                <div className="min-w-0">
                  <p>
                    {event.type === 'APPROVED' ? 'Khách duyệt' : 'Khách muốn sửa'}{' '}
                    {MILESTONE_LABELS[event.milestone].toLowerCase()}
                  </p>
                  <p className="text-muted-foreground text-xs">
                    {event.createdByName ?? 'Không rõ'} · {formatDateTime(event.createdAt)}
                  </p>
                  {event.note && (
                    <p className="bg-muted/60 mt-1 rounded-md px-2.5 py-1.5">{event.note}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}

      <ReasonDialog
        open={!!revising}
        onClose={() => setRevising(null)}
        title={revising ? `Khách muốn sửa ${MILESTONE_LABELS[revising].toLowerCase()}` : ''}
        description="Ghi rõ khách muốn sửa gì để nhà thiết kế làm theo. Mốc đã duyệt sẽ quay về chờ duyệt."
        label="Nội dung cần sửa"
        confirmLabel="Ghi yêu cầu sửa"
        error={revising ? errorText : null}
        pending={record.isPending}
        onConfirm={(note) =>
          revising &&
          record.mutate(
            { id: project.id, milestone: revising, action: 'revise', note },
            { onSuccess: () => setRevising(null) },
          )
        }
      />
    </section>
  )
}
