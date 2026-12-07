import { Plus } from 'lucide-react'
import { useState } from 'react'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import PaginationBar from '@/components/common/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth'
import { TeamFormDialog, TeamTable, useDeleteTeam, useTeams, type Team } from '@/features/teams'
import { useUrlFilters } from '@/hooks/useUrlFilters'
import { getProblemDetail } from '@/lib/apiClient'

const PAGE_SIZE = 20

// ADMIN quản lý mọi nhóm; MANAGER chỉ xem nhóm mình làm trưởng nhóm
export default function TeamsPage() {
  const { data: currentUser } = useCurrentUser()
  const canManage = currentUser?.role === 'ADMIN'
  const filters = useUrlFilters()
  const { data, isPending, isError, refetch } = useTeams({ page: filters.page, size: PAGE_SIZE })

  const [formTeam, setFormTeam] = useState<Team | null | undefined>(undefined)
  const [deleting, setDeleting] = useState<Team | null>(null)
  const deleteMutation = useDeleteTeam()

  const confirmDelete = () => {
    if (!deleting) return
    deleteMutation.mutate(deleting.id, { onSettled: () => setDeleting(null) })
  }
  const deleteError = deleteMutation.isError
    ? getProblemDetail(deleteMutation.error)?.code === 'TEAM_NOT_EMPTY'
      ? 'Nhóm còn thành viên. Hãy chuyển các thành viên sang nhóm khác trước khi xóa.'
      : 'Không xóa được nhóm.'
    : null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Nhóm"
        description="Trưởng nhóm thấy khách và dự án của cả nhóm"
        actions={
          canManage && (
            <Button onClick={() => setFormTeam(null)}>
              <Plus />
              Thêm nhóm
            </Button>
          )
        }
      />

      {deleteError && (
        <p role="alert" className="text-destructive text-sm">
          {deleteError}
        </p>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          {isPending ? (
            <LoadingState label="Đang tải danh sách nhóm..." />
          ) : isError ? (
            <ErrorState message="Không tải được danh sách nhóm." onRetry={() => void refetch()} />
          ) : data.content.length === 0 ? (
            <EmptyState
              title="Chưa có nhóm nào"
              description={canManage ? 'Tạo nhóm để chia nhân viên theo đội.' : undefined}
            />
          ) : (
            <>
              <TeamTable
                teams={data.content}
                canManage={canManage}
                onEdit={setFormTeam}
                onDelete={(team) => {
                  deleteMutation.reset()
                  setDeleting(team)
                }}
              />
              <PaginationBar
                page={data.number}
                totalPages={data.totalPages}
                totalElements={data.totalElements}
                onPageChange={filters.setPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* undefined: đóng; null: thêm mới; có nhóm: sửa */}
      <TeamFormDialog
        open={formTeam !== undefined}
        onOpenChange={(open) => !open && setFormTeam(undefined)}
        team={formTeam ?? undefined}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={`Xóa nhóm ${deleting?.name ?? ''}?`}
        description="Chỉ xóa được nhóm không còn thành viên."
        confirmLabel="Xóa nhóm"
        onConfirm={confirmDelete}
        pending={deleteMutation.isPending}
      />
    </div>
  )
}
