import dayjs from 'dayjs'
import { CalendarClock, Clock } from 'lucide-react'
import type { DragEvent } from 'react'
import { Link } from 'react-router'
import InitialsAvatar from '@/components/common/InitialsAvatar'
import { formatCompactVND, formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { daysInStage, STALE_STAGE_DAYS } from '../labels'
import type { ProjectSummary } from '../types'

type Props = {
  project: ProjectSummary
  // Không có là thẻ không kéo được (người xem không đổi được giai đoạn)
  onDragStart?: (project: ProjectSummary, event: DragEvent) => void
  onDragEnd?: () => void
  dragging?: boolean
}

// Thẻ dự án trên bảng kéo thả: mã, tên, khách, số ngày ở giai đoạn, hạn bàn giao, ngân sách
export default function ProjectCard({ project, onDragStart, onDragEnd, dragging }: Props) {
  const days = daysInStage(project)
  const stale = days >= STALE_STAGE_DAYS && project.stage !== 'HANDOVER'
  const overdue =
    !!project.expectedHandoverDate &&
    project.stage !== 'HANDOVER' &&
    dayjs(project.expectedHandoverDate).isBefore(dayjs(), 'day')

  return (
    <article
      draggable={!!onDragStart}
      onDragStart={onDragStart ? (event) => onDragStart(project, event) : undefined}
      onDragEnd={onDragEnd}
      className={cn(
        'bg-card shadow-card hover:border-primary/40 flex flex-col gap-2.5 rounded-lg border p-3 transition',
        onDragStart && 'cursor-grab active:cursor-grabbing',
        dragging && 'opacity-40',
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Link
            to={`/projects/${project.id}`}
            className="text-primary font-mono text-xs font-semibold hover:underline"
          >
            {project.code}
          </Link>
          <p className="truncate text-sm font-medium" title={project.name}>
            {project.name}
          </p>
          <p className="text-muted-foreground truncate text-xs">
            {project.customerName ?? 'Khách đã xóa'}
          </p>
        </div>
        {project.designerName && (
          <span title={`Thiết kế: ${project.designerName}`}>
            <InitialsAvatar name={project.designerName} className="size-7 text-xs" />
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span
          className={cn(
            'inline-flex items-center gap-1',
            stale ? 'text-warning font-medium' : 'text-muted-foreground',
          )}
          title="Số ngày ở giai đoạn hiện tại"
        >
          <Clock className="size-3.5" aria-hidden />
          {days === 0 ? 'Hôm nay' : `${days} ngày`}
        </span>
        {project.expectedHandoverDate && (
          <span
            className={cn(
              'inline-flex items-center gap-1',
              overdue ? 'text-destructive font-medium' : 'text-muted-foreground',
            )}
            title="Ngày bàn giao dự kiến"
          >
            <CalendarClock className="size-3.5" aria-hidden />
            {overdue && 'Trễ hẹn · '}
            {formatDateTime(project.expectedHandoverDate, 'DD/MM/YYYY')}
          </span>
        )}
        {project.budget !== null && (
          <span className="text-muted-foreground ml-auto tabular-nums">
            {formatCompactVND(project.budget)}
          </span>
        )}
      </div>
    </article>
  )
}
