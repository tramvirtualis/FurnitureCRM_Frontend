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
  DesignMilestones,
  HandoverDialog,
  isClosed,
  nextStage,
  previousStage,
  PROJECT_STAGE_LABELS,
  PROJECT_TYPE_LABELS,
  ProjectFormDialog,
  ProjectHistory,
  ProjectStageBadge,
  ProjectStageStepper,
  ReasonDialog,
  useCancelProject,
  useChangeProjectStage,
  useProject,
  warrantyDaysLeft,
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
  const [dialog, setDialog] = useState<'back' | 'cancel' | 'handover' | null>(null)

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
  const next = nextStage(project.stage, project.type)
  const previous = previousStage(project.stage, project.type)
  // Rời thiết kế phải được khách duyệt đủ các mốc (backend cũng chặn)
  const pendingMilestones =
    project.stage === 'DESIGN' ? project.milestones.filter((state) => !state.approved).length : 0
  // Nghiệm thu chưa đạt thì về lắp đặt sửa các hạng mục khách chỉ ra
  const fixing = project.stage === 'ACCEPTANCE'
  const showMilestones = project.stage === 'DESIGN' || project.milestoneHistory.length > 0
  const warrantyLeft = warrantyDaysLeft(project)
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
                  {fixing ? 'Cần sửa, về lắp đặt' : `Lùi về ${PROJECT_STAGE_LABELS[previous]}`}
                </Button>
              )}
              {next && (
                <Button
                  disabled={change.isPending || pendingMilestones > 0}
                  onClick={() => {
                    resetErrors()
                    if (next === 'HANDOVER') setDialog('handover')
                    else change.mutate({ id: project.id, stage: next })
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

      {pendingMilestones > 0 && next && (
        <p className="bg-warning-soft text-warning rounded-md px-4 py-3 text-sm">
          Còn {pendingMilestones} mốc thiết kế chờ khách duyệt. Duyệt đủ mới chuyển sang{' '}
          {PROJECT_STAGE_LABELS[next]} được.
        </p>
      )}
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

      {showMilestones && (
        <Card>
          <CardHeader>
            <CardTitle>Duyệt thiết kế</CardTitle>
          </CardHeader>
          <CardContent>
            <DesignMilestones project={project} editable={project.stage === 'DESIGN'} />
          </CardContent>
        </Card>
      )}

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
              <InfoItem label="Loại dự án">{PROJECT_TYPE_LABELS[project.type]}</InfoItem>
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
              {project.warrantyUntil && warrantyLeft !== null && (
                <InfoItem label="Bảo hành">
                  <span className={cn(warrantyLeft < 0 && 'text-muted-foreground')}>
                    Đến {formatDateTime(project.warrantyUntil, 'DD/MM/YYYY')} ·{' '}
                    {warrantyLeft < 0 ? 'đã hết hạn' : `còn ${warrantyLeft} ngày`}
                  </span>
                </InfoItem>
              )}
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
            <ProjectHistory history={project.history} type={project.type} />
          </CardContent>
        </Card>
      </div>

      <ProjectFormDialog open={editing} onOpenChange={setEditing} project={project} />
      <ReasonDialog
        open={dialog === 'back'}
        onClose={() => setDialog(null)}
        title={
          fixing
            ? 'Nghiệm thu chưa đạt, về lắp đặt?'
            : previous
              ? `Lùi về ${PROJECT_STAGE_LABELS[previous]}?`
              : ''
        }
        description={
          fixing
            ? 'Ghi các hạng mục khách yêu cầu sửa để đội lắp đặt xử lý, sửa xong thì nghiệm thu lại.'
            : 'Ghi lý do để cả nhóm biết vì sao dự án quay lại giai đoạn trước.'
        }
        label={fixing ? 'Hạng mục cần sửa' : 'Lý do lùi giai đoạn'}
        confirmLabel={fixing ? 'Về lắp đặt' : 'Lùi giai đoạn'}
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
      <HandoverDialog
        open={dialog === 'handover'}
        onClose={() => setDialog(null)}
        error={dialog === 'handover' ? errorText : null}
        pending={change.isPending}
        onConfirm={(warrantyUntil) =>
          change.mutate(
            { id: project.id, stage: 'HANDOVER', warrantyUntil },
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
