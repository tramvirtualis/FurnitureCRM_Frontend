import { KanbanSquare, List, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import OptionSelect from '@/components/common/OptionSelect'
import PagedList from '@/components/common/PagedList'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useCurrentUser } from '@/features/auth'
import {
  canManageProjects,
  HandoverDialog,
  nextStage,
  PROJECT_STAGE_LABELS,
  PROJECT_STAGES,
  PROJECT_TYPE_LABELS,
  PROJECT_TYPES,
  ProjectBoard,
  ProjectFormDialog,
  ProjectTable,
  ReasonDialog,
  useChangeProjectStage,
  useProjectBoard,
  useProjects,
  type ProjectStage,
  type ProjectSummary,
  type ProjectType,
} from '@/features/projects'
import { StoreFilter } from '@/features/stores'
import { useSearchInput, useUrlFilters } from '@/hooks/useUrlFilters'
import { getProblemDetail } from '@/lib/apiClient'

const PAGE_SIZE = 20
const STAGE_OPTIONS = PROJECT_STAGES.map((value) => ({
  value,
  label: PROJECT_STAGE_LABELS[value],
}))
const TYPE_OPTIONS = PROJECT_TYPES.map((value) => ({ value, label: PROJECT_TYPE_LABELS[value] }))

// Ai cũng vào được; backend chỉ trả dự án trong phạm vi (DESIGNER: dự án được giao)
export default function ProjectsPage() {
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()
  const canCreate = canManageProjects(currentUser?.role)
  const filters = useUrlFilters()
  const listView = filters.get('view') === 'list'
  // Lọc chi nhánh dùng chung cho cả bảng và danh sách
  const storeId = filters.get('storeId') ? Number(filters.get('storeId')) : undefined
  const type = PROJECT_TYPES.find((t) => t === filters.get('type'))
  const [creating, setCreating] = useState(false)

  const setView = (view: 'list' | undefined) => filters.update({ view })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Dự án"
        description="Nội thất trọn gói từ khảo sát tới bàn giao"
        actions={
          <>
            <StoreFilter
              value={filters.get('storeId')}
              onChange={(value) => filters.update({ storeId: value || undefined })}
            />
            <div className="flex rounded-md border p-0.5" role="group" aria-label="Kiểu hiển thị">
              <Button
                variant={listView ? 'ghost' : 'secondary'}
                size="icon"
                className="size-8"
                aria-label="Bảng giai đoạn"
                aria-pressed={!listView}
                onClick={() => setView(undefined)}
              >
                <KanbanSquare />
              </Button>
              <Button
                variant={listView ? 'secondary' : 'ghost'}
                size="icon"
                className="size-8"
                aria-label="Danh sách"
                aria-pressed={listView}
                onClick={() => setView('list')}
              >
                <List />
              </Button>
            </div>
            {canCreate && (
              <Button onClick={() => setCreating(true)}>
                <Plus />
                Tạo dự án
              </Button>
            )}
          </>
        }
      />

      {listView ? (
        <ProjectList storeId={storeId} type={type} />
      ) : (
        <BoardView storeId={storeId} type={type ?? 'DESIGN_AND_BUILD'} />
      )}

      <ProjectFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(project) => navigate(`/projects/${project.id}`)}
      />
    </div>
  )
}

// Mỗi loại dự án một bảng vì các cột (giai đoạn) khác nhau
function BoardTypeTabs({ type }: { type: ProjectType }) {
  const filters = useUrlFilters()
  return (
    <div className="flex w-fit rounded-md border p-0.5" role="group" aria-label="Loại dự án">
      {PROJECT_TYPES.map((value) => (
        <Button
          key={value}
          variant={value === type ? 'secondary' : 'ghost'}
          size="sm"
          aria-pressed={value === type}
          onClick={() => filters.update({ type: value === 'DESIGN_AND_BUILD' ? undefined : value })}
        >
          {PROJECT_TYPE_LABELS[value]}
        </Button>
      ))}
    </div>
  )
}

// Kéo thẻ sang cột liền sau là chuyển ngay (bàn giao thì hỏi hạn bảo hành); kéo lùi về cột trước thì hỏi lý do
function BoardView({ storeId, type }: { storeId?: number; type: ProjectType }) {
  return (
    <div className="flex flex-col gap-3">
      <BoardTypeTabs type={type} />
      <BoardContent storeId={storeId} type={type} />
    </div>
  )
}

function BoardContent({ storeId, type }: { storeId?: number; type: ProjectType }) {
  const { data, isPending, isError, refetch } = useProjectBoard(type, storeId)
  const change = useChangeProjectStage()
  const [goingBack, setGoingBack] = useState<{
    project: ProjectSummary
    target: ProjectStage
  } | null>(null)
  const [handingOver, setHandingOver] = useState<ProjectSummary | null>(null)
  const error = change.isError
    ? (getProblemDetail(change.error)?.detail ?? 'Không chuyển được giai đoạn.')
    : null

  if (isPending) return <LoadingState label="Đang tải bảng dự án..." />
  if (isError) {
    return <ErrorState message="Không tải được bảng dự án." onRetry={() => void refetch()} />
  }

  const total = data.columns.reduce((sum, column) => sum + column.count, 0)
  if (total === 0 && data.cancelledCount === 0) {
    return (
      <Card>
        <CardContent>
          <EmptyState
            title={
              storeId
                ? 'Chi nhánh này chưa có dự án loại này'
                : `Chưa có dự án ${PROJECT_TYPE_LABELS[type].toLowerCase()}`
            }
            description="Tạo dự án khi khách cần làm nội thất."
          />
        </CardContent>
      </Card>
    )
  }

  const move = (project: ProjectSummary, target: ProjectStage) => {
    change.reset()
    if (target !== nextStage(project.stage, data.type)) {
      setGoingBack({ project, target })
    } else if (target === 'HANDOVER') {
      setHandingOver(project)
    } else {
      change.mutate({ id: project.id, stage: target })
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-muted-foreground text-sm">
        Kéo thẻ sang cột kế bên để chuyển giai đoạn. Thẻ nằm lâu nhất ở trên cùng mỗi cột.
        {data.cancelledCount > 0 && (
          <>
            {' '}
            <Link
              to={`/projects?view=list&stage=CANCELLED${storeId ? `&storeId=${storeId}` : ''}`}
              className="text-primary hover:underline"
            >
              {data.cancelledCount} dự án đã hủy
            </Link>
          </>
        )}
      </p>
      {error && !goingBack && !handingOver && (
        <p role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
      <ProjectBoard board={data} onMove={move} />

      <HandoverDialog
        open={handingOver !== null}
        onClose={() => {
          setHandingOver(null)
          change.reset()
        }}
        error={handingOver ? error : null}
        pending={change.isPending}
        onConfirm={(warrantyUntil) =>
          handingOver &&
          change.mutate(
            { id: handingOver.id, stage: 'HANDOVER', warrantyUntil },
            { onSuccess: () => setHandingOver(null) },
          )
        }
      />

      <ReasonDialog
        open={goingBack !== null}
        onClose={() => {
          setGoingBack(null)
          change.reset()
        }}
        title={
          goingBack
            ? `Lùi ${goingBack.project.code} về ${PROJECT_STAGE_LABELS[goingBack.target]}?`
            : ''
        }
        description="Ghi lý do để cả nhóm biết vì sao dự án quay lại giai đoạn trước."
        label="Lý do lùi giai đoạn"
        confirmLabel="Lùi giai đoạn"
        error={goingBack ? error : null}
        pending={change.isPending}
        onConfirm={(note) =>
          goingBack &&
          change.mutate(
            { id: goingBack.project.id, stage: goingBack.target, note },
            { onSuccess: () => setGoingBack(null) },
          )
        }
      />
    </div>
  )
}

function ProjectList({ storeId, type }: { storeId?: number; type?: ProjectType }) {
  const filters = useUrlFilters()
  const q = filters.get('q')
  const stage = PROJECT_STAGES.find((s) => s === filters.get('stage'))
  const search = useSearchInput(q, (value) => filters.update({ q: value || undefined }))
  const query = useProjects({
    q: q || undefined,
    stage,
    type,
    storeId,
    page: filters.page,
    size: PAGE_SIZE,
  })
  const hasFilters = !!(q || stage || type || storeId)

  return (
    <Card>
      <CardContent className="flex flex-col gap-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
            <Input
              type="search"
              aria-label="Tìm dự án"
              placeholder="Tìm theo tên dự án hoặc mã DA..."
              className="pl-8"
              value={search.keyword}
              onChange={(event) => search.change(event.target.value)}
            />
          </div>
          <OptionSelect
            aria-label="Lọc theo giai đoạn"
            className="sm:w-52"
            value={stage ?? ''}
            onChange={(value) => filters.update({ stage: value || undefined })}
            options={STAGE_OPTIONS}
            emptyLabel="Mọi giai đoạn"
          />
          <OptionSelect
            aria-label="Lọc theo loại dự án"
            className="sm:w-52"
            value={type ?? ''}
            onChange={(value) => filters.update({ type: value || undefined })}
            options={TYPE_OPTIONS}
            emptyLabel="Mọi loại dự án"
          />
        </div>
        <PagedList
          query={query}
          loadingLabel="Đang tải danh sách dự án..."
          errorMessage="Không tải được danh sách dự án."
          onPageChange={filters.setPage}
          empty={
            hasFilters ? (
              <EmptyState
                title="Không có dự án phù hợp"
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      search.reset()
                      filters.update({
                        q: undefined,
                        stage: undefined,
                        type: undefined,
                        storeId: undefined,
                      })
                    }}
                  >
                    Xóa bộ lọc
                  </Button>
                }
              />
            ) : (
              <EmptyState title="Chưa có dự án nào" />
            )
          }
        >
          {(projects) => <ProjectTable projects={projects} />}
        </PagedList>
      </CardContent>
    </Card>
  )
}
