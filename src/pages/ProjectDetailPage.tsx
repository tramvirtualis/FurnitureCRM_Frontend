import dayjs from 'dayjs'
import { ArrowLeft, ArrowRight, Ban, Pencil, Undo2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import InitialsAvatar from '@/components/common/InitialsAvatar'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth'
import {
  canManageProjects,
  isClosed,
  nextStage,
  previousStage,
  PROJECT_STAGE_LABELS,
  ProjectFormDialog,
  ProjectHistory,
  ProjectStageBadge,
  ProjectStageStepper,
  ReasonDialog,
  useCancelProject,
  useChangeProjectStage,
  useProject,
} from '@/features/projects'
import { getProblemDetail } from '@/lib/apiClient'
import { formatDateTime, formatVND } from '@/lib/format'
import { cn } from '@/lib/utils'

const backLink = (
  <Link to="/projects" className="inline-flex items-center gap-1 hover:underline">
    <ArrowLeft className="size-3.5" />
    Dự án
  </Link>
)

export default function ProjectDetailPage() {
  const projectId = Number(useParams().id)
  const validId = Number.isInteger(projectId) && projectId > 0
  const { data: project, isPending, isError, error, refetch } = useProject(projectId, validId)
  const { data: currentUser } = useCurrentUser()
  const canManage = canManageProjects(currentUser?.role)

  const change = useChangeProjectStage()
  const cancel = useCancelProject()
  const [editing, setEditing] = useState(false)
  const [dialog, setDialog] = useState<'back' | 'cancel' | null>(null)

  if (!validId || getProblemDetail(error)?.status === 404) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader breadcrumb={backLink} title="Không tìm thấy dự án" />
        <EmptyState
          title="Dự án không tồn tại hoặc bạn không có quyền xem."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/projects">Về danh sách dự án</Link>
            </Button>
          }
        />
      </div>
    )
  }
  if (isPending) return <LoadingState label="Đang tải dự án..." />
  if (isError) {
    return <ErrorState message="Không tải được dự án." onRetry={() => void refetch()} />
  }

  const closed = isClosed(project.stage)
  const next = nextStage(project.stage)
  const previous = previousStage(project.stage)
  const failed = [change, cancel].find((m) => m.isError)
  const errorText = failed
    ? (getProblemDetail(failed.error)?.detail ?? 'Thao tác không thành công.')
    : null
  const resetErrors = () => [change, cancel].forEach((m) => m.reset())
  const overdue =
    !!project.expectedHandoverDate &&
    !closed &&
    dayjs(project.expectedHandoverDate).isBefore(dayjs(), 'day')

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumb={backLink}
        title={
          <>
            {project.name}
            <ProjectStageBadge stage={project.stage} />
          </>
        }
        description={
          <>
            <span className="font-mono">{project.code}</span> ·{' '}
            {project.customerName ?? 'Khách đã xóa'}
          </>
        }
        actions={
          !closed && (
            <>
              {canManage && (
                <>
                  <Button variant="outline" onClick={() => setEditing(true)}>
                    <Pencil />
                    Sửa
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      resetErrors()
                      setDialog('cancel')
                    }}
                  >
                    <Ban />
                    Hủy dự án
                  </Button>
                </>
              )}
              {previous && (
                <Button
                  variant="outline"
                  onClick={() => {
                    resetErrors()
                    setDialog('back')
                  }}
                >
                  <Undo2 />
                  Lùi về {PROJECT_STAGE_LABELS[previous]}
                </Button>
              )}
              {next && (
                <Button
                  disabled={change.isPending}
                  onClick={() => {
                    resetErrors()
                    change.mutate({ id: project.id, stage: next })
                  }}
                >
                  Chuyển sang {PROJECT_STAGE_LABELS[next]}
                  <ArrowRight />
                </Button>
              )}
            </>
          )
        }
      />

      {errorText && !dialog && (
        <p role="alert" className="text-destructive text-sm">
          {errorText}
        </p>
      )}
      {project.stage === 'CANCELLED' && project.cancelReason && (
        <p className="bg-destructive/10 text-destructive rounded-md px-4 py-3 text-sm">
          Dự án đã hủy: {project.cancelReason}
        </p>
      )}

      <Card>
        <CardContent>
          <ProjectStageStepper project={project} />
        </CardContent>
      </Card>

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Thông tin</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <InfoItem label="Khách hàng">
                {project.customerName && (
                  <Link
                    to={`/customers/${project.customerId}`}
                    className="flex items-center gap-2.5 font-medium hover:underline"
                  >
                    <InitialsAvatar name={project.customerName} />
                    {project.customerName}
                  </Link>
                )}
              </InfoItem>
              <InfoItem label="Sale phụ trách">{project.ownerName}</InfoItem>
              <InfoItem label="Chi nhánh">{project.storeName}</InfoItem>
              <InfoItem label="Nhà thiết kế">
                {project.designerName ?? (
                  <span className="text-warning text-sm">Chưa giao nhà thiết kế</span>
                )}
              </InfoItem>
              <InfoItem label="Ngân sách dự kiến">
                {project.budget === null ? null : formatVND(project.budget)}
              </InfoItem>
              <InfoItem label="Bàn giao dự kiến">
                {project.expectedHandoverDate && (
                  <span className={cn(overdue && 'text-destructive font-medium')}>
                    {formatDateTime(project.expectedHandoverDate, 'DD/MM/YYYY')}
                    {overdue && ' · đã trễ hẹn'}
                  </span>
                )}
              </InfoItem>
              <InfoItem label="Địa chỉ dự án">{project.address}</InfoItem>
              <div className="sm:col-span-2">
                <InfoItem label="Mô tả">
                  {project.description && (
                    <span className="whitespace-pre-line">{project.description}</span>
                  )}
                </InfoItem>
              </div>
              <InfoItem label="Người tạo">
                {project.createdByName} · {formatDateTime(project.createdAt)}
              </InfoItem>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lịch sử giai đoạn</CardTitle>
          </CardHeader>
          <CardContent>
            <ProjectHistory history={project.history} />
          </CardContent>
        </Card>
      </div>

      <ProjectFormDialog open={editing} onOpenChange={setEditing} project={project} />
      <ReasonDialog
        open={dialog === 'back'}
        onClose={() => setDialog(null)}
        title={previous ? `Lùi về ${PROJECT_STAGE_LABELS[previous]}?` : ''}
        description="Ghi lý do để cả nhóm biết vì sao dự án quay lại giai đoạn trước."
        label="Lý do lùi giai đoạn"
        confirmLabel="Lùi giai đoạn"
        error={dialog === 'back' ? errorText : null}
        pending={change.isPending}
        onConfirm={(note) =>
          previous &&
          change.mutate(
            { id: project.id, stage: previous, note },
            { onSuccess: () => setDialog(null) },
          )
        }
      />
      <ReasonDialog
        open={dialog === 'cancel'}
        onClose={() => setDialog(null)}
        title={`Hủy dự án ${project.code}?`}
        description="Dự án sẽ dừng ở giai đoạn hiện tại và không thay đổi được nữa."
        label="Lý do hủy"
        confirmLabel="Hủy dự án"
        destructive
        error={dialog === 'cancel' ? errorText : null}
        pending={cancel.isPending}
        onConfirm={(reason) =>
          cancel.mutate({ id: project.id, reason }, { onSuccess: () => setDialog(null) })
        }
      />
    </div>
  )
}

function InfoItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="mt-0.5">
        {children || <span className="text-muted-foreground">Chưa có</span>}
      </dd>
    </div>
  )
}
