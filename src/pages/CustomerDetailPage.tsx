import { ArrowLeft, Pencil, ShoppingCart, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import CompletenessMeter from '@/components/common/CompletenessMeter'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useCurrentUser } from '@/features/auth'
import {
  canDeleteCustomer,
  CustomerFormDialog,
  customerProfileItems,
  CustomerStatusBadge,
  SOURCE_LABELS,
  STATUS_LABELS,
  useCustomer,
  useDeleteCustomer,
} from '@/features/customers'
import { ORDER_ROLES } from '@/features/orders'
import {
  canManageProjects,
  ProjectFormDialog,
  ProjectTable,
  useProjects,
} from '@/features/projects'
import { getProblemDetail } from '@/lib/apiClient'
import { formatDateTime } from '@/lib/format'

const backLink = (
  <Link to="/customers" className="inline-flex items-center gap-1 hover:underline">
    <ArrowLeft className="size-3.5" />
    Khách hàng
  </Link>
)

export default function CustomerDetailPage() {
  const navigate = useNavigate()
  const customerId = Number(useParams().id)
  const validId = Number.isInteger(customerId) && customerId > 0

  const { data: customer, isPending, isError, error, refetch } = useCustomer(customerId, validId)
  const { data: currentUser } = useCurrentUser()
  const deleteMutation = useDeleteCustomer()
  const [editing, setEditing] = useState(false)
  const [creatingProject, setCreatingProject] = useState(false)
  // Ô cần đặt con trỏ khi mở form sửa từ thước hồ sơ
  const [editFocus, setEditFocus] = useState<string | undefined>()
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  if (!validId || getProblemDetail(error)?.status === 404) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader breadcrumb={backLink} title="Không tìm thấy khách hàng" />
        <EmptyState
          title="Khách hàng không tồn tại, đã bị xóa hoặc bạn không có quyền xem."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/customers">Về danh sách khách hàng</Link>
            </Button>
          }
        />
      </div>
    )
  }
  if (isPending) return <LoadingState label="Đang tải thông tin khách hàng..." />
  if (isError) {
    return (
      <ErrorState message="Không tải được thông tin khách hàng." onRetry={() => void refetch()} />
    )
  }

  const role = currentUser?.role
  // Chỉ ADMIN, MANAGER chia người phụ trách (khớp form sửa khách)
  const canAssignOwner = role === 'ADMIN' || role === 'MANAGER'
  const canCreateOrder = !!role && (ORDER_ROLES as readonly string[]).includes(role)
  const openEdit = (focusId?: string) => {
    setEditFocus(focusId)
    setEditing(true)
  }
  const profileItems = customerProfileItems(customer).map((item) => ({
    label: item.label,
    done: item.done,
    onAdd:
      item.focusId && (item.focusId !== 'ownerId' || canAssignOwner)
        ? () => openEdit(item.focusId)
        : undefined,
  }))

  const deleteCustomer = () =>
    deleteMutation.mutate(customer.id, {
      onSuccess: () => navigate('/customers', { replace: true }),
      onSettled: () => setConfirmingDelete(false),
    })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumb={backLink}
        title={
          <>
            {customer.fullName}
            <CustomerStatusBadge status={customer.status} />
          </>
        }
        description={customer.phone}
        actions={
          <>
            <Button variant="outline" onClick={() => openEdit()}>
              <Pencil />
              Sửa
            </Button>
            {canCreateOrder && (
              <Button asChild>
                {/* Khách được chọn sẵn trong form đơn, khỏi tìm lại */}
                <Link
                  to="/orders/new"
                  state={{ customer: { id: customer.id, label: customer.fullName } }}
                >
                  <ShoppingCart />
                  Tạo đơn
                </Link>
              </Button>
            )}
            {canDeleteCustomer(currentUser?.role) && (
              <Button variant="outline" onClick={() => setConfirmingDelete(true)}>
                <Trash2 />
                Xóa
              </Button>
            )}
          </>
        }
      />

      {deleteMutation.isError && (
        <p role="alert" className="text-destructive text-sm">
          {getProblemDetail(deleteMutation.error)?.detail ?? 'Không xóa được khách hàng.'}
        </p>
      )}

      <Tabs defaultValue="info">
        <TabsList>
          <TabsTrigger value="info">Thông tin</TabsTrigger>
          <TabsTrigger value="projects">Dự án</TabsTrigger>
          <TabsTrigger value="activities">Hoạt động</TabsTrigger>
        </TabsList>
        <TabsContent value="info" className="grid items-start gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardContent>
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                <InfoItem label="Số điện thoại">{customer.phone}</InfoItem>
                <InfoItem label="Email">{customer.email}</InfoItem>
                <InfoItem label="Địa chỉ">{customer.address}</InfoItem>
                <InfoItem label="Nguồn">{SOURCE_LABELS[customer.source]}</InfoItem>
                <InfoItem label="Trạng thái">{STATUS_LABELS[customer.status]}</InfoItem>
                <InfoItem label="Phụ trách">{customer.ownerName ?? 'Chưa chia'}</InfoItem>
                <InfoItem label="Ngày tạo">{formatDateTime(customer.createdAt)}</InfoItem>
                <InfoItem label="Cập nhật lần cuối">{formatDateTime(customer.updatedAt)}</InfoItem>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardContent>
              <CompletenessMeter title="Hồ sơ khách" items={profileItems} />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="projects">
          <Card>
            <CardContent>
              <CustomerProjects
                customerId={customer.id}
                canCreate={canManageProjects(currentUser?.role)}
                onCreate={() => setCreatingProject(true)}
              />
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="activities">
          <Card>
            <CardContent>
              <EmptyState
                title="Lịch sử chăm sóc khách sẽ hiện ở đây"
                description="Cuộc gọi, tin nhắn, lịch hẹn. Sắp có."
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <ProjectFormDialog
        open={creatingProject}
        onOpenChange={setCreatingProject}
        customer={{ id: customer.id, label: customer.fullName }}
        onSaved={(project) => navigate(`/projects/${project.id}`)}
      />
      <CustomerFormDialog
        open={editing}
        onOpenChange={setEditing}
        customer={customer}
        focusId={editFocus}
      />
      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title={`Xóa khách hàng ${customer.fullName}?`}
        description="Khách sẽ không còn hiện trong danh sách. Số điện thoại có thể dùng lại cho khách mới."
        confirmLabel="Xóa khách hàng"
        onConfirm={deleteCustomer}
        pending={deleteMutation.isPending}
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

// Dự án của khách, mới cập nhật trước; tối đa 20 dự án (một khách hiếm khi có nhiều hơn)
function CustomerProjects({
  customerId,
  canCreate,
  onCreate,
}: {
  customerId: number
  canCreate: boolean
  onCreate: () => void
}) {
  const { data, isPending, isError, refetch } = useProjects({ customerId, page: 0, size: 20 })
  const create = canCreate ? (
    <Button size="sm" onClick={onCreate}>
      Tạo dự án
    </Button>
  ) : undefined

  if (isPending) return <LoadingState label="Đang tải dự án..." />
  if (isError) return <ErrorState message="Không tải được dự án." onRetry={() => void refetch()} />
  if (data.content.length === 0) {
    return <EmptyState title="Khách chưa có dự án nào" action={create} />
  }
  return (
    <div className="flex flex-col gap-3">
      {create && <div className="self-end">{create}</div>}
      <ProjectTable projects={data.content} />
    </div>
  )
}
