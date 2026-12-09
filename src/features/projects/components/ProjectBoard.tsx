import { useState, type DragEvent } from 'react'
import { cn } from '@/lib/utils'
import { nextStage, PROJECT_STAGE_LABELS, previousStage } from '../labels'
import type { ProjectBoard as Board, ProjectStage, ProjectSummary } from '../types'
import ProjectCard from './ProjectCard'
import { PROJECT_STAGE_ICONS } from './ProjectStageBadge'

type Props = {
  board: Board
  // Không có là người xem không đổi được giai đoạn: thẻ không kéo được
  onMove?: (project: ProjectSummary, target: ProjectStage) => void
}

/**
 * Bảng kéo thả theo giai đoạn. Kéo một thẻ thì chỉ hai cột liền kề (giai đoạn liền sau, liền trước)
 * sáng lên để thả; các cột khác mờ đi, nên không cần thử mới biết chỗ nào thả được.
 */
export default function ProjectBoard({ board, onMove }: Props) {
  const [dragged, setDragged] = useState<ProjectSummary | null>(null)
  const [over, setOver] = useState<ProjectStage | null>(null)
  const allowed = dragged
    ? [nextStage(dragged.stage, board.type), previousStage(dragged.stage, board.type)]
    : []

  const startDrag = (project: ProjectSummary, event: DragEvent) => {
    event.dataTransfer.effectAllowed = 'move'
    // Firefox chỉ cho kéo khi có dữ liệu
    event.dataTransfer.setData('text/plain', String(project.id))
    setDragged(project)
  }
  const endDrag = () => {
    setDragged(null)
    setOver(null)
  }

  return (
    <div className="-mx-1 overflow-x-auto pb-2">
      <div className="flex min-w-max gap-3 px-1">
        {board.columns.map((column) => {
          const Icon = PROJECT_STAGE_ICONS[column.stage]
          const canDrop = allowed.includes(column.stage)
          return (
            <section
              key={column.stage}
              aria-label={`${PROJECT_STAGE_LABELS[column.stage]}: ${column.count} dự án`}
              onDragOver={(event) => {
                if (!canDrop) return
                event.preventDefault()
                setOver(column.stage)
              }}
              onDragLeave={() => setOver((current) => (current === column.stage ? null : current))}
              onDrop={(event) => {
                event.preventDefault()
                if (dragged && canDrop) onMove?.(dragged, column.stage)
                endDrag()
              }}
              className={cn(
                'bg-muted/60 flex w-64 shrink-0 flex-col gap-2 rounded-lg p-2 transition',
                dragged && !canDrop && column.stage !== dragged.stage && 'opacity-45',
                canDrop && 'ring-primary/40 ring-2',
                over === column.stage && 'bg-accent ring-primary',
              )}
            >
              <header className="flex items-center gap-2 px-1 py-1">
                <Icon className="text-primary size-4" aria-hidden />
                <h2 className="text-sm font-semibold">{PROJECT_STAGE_LABELS[column.stage]}</h2>
                <span className="bg-card text-muted-foreground ml-auto rounded-full px-2 text-xs tabular-nums">
                  {column.count}
                </span>
              </header>
              <div className="flex min-h-24 flex-col gap-2">
                {column.projects.length === 0 ? (
                  <p className="text-muted-foreground px-1 py-6 text-center text-xs">
                    {canDrop ? 'Thả vào đây' : 'Chưa có dự án'}
                  </p>
                ) : (
                  column.projects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      onDragStart={onMove ? startDrag : undefined}
                      onDragEnd={endDrag}
                      dragging={dragged?.id === project.id}
                    />
                  ))
                )}
                {column.count > column.projects.length && (
                  <p className="text-muted-foreground px-1 text-xs">
                    Và {column.count - column.projects.length} dự án khác
                  </p>
                )}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
