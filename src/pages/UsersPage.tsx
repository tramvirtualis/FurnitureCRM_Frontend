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
import { ROLES, useCurrentUser } from '@/features/auth'
import { ALL_TEAMS, useTeams } from '@/features/teams'
import {
  ResetPasswordDialog,
  UserFilters,
  UserFormDialog,
  UserTable,
  useSetUserActive,
  useUsers,
  type User,
} from '@/features/users'
import { useSearchInput, useUrlFilters } from '@/hooks/useUrlFilters'
import { getProblemDetail } from '@/lib/apiClient'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 20

// Lỗi backend khi khóa tài khoản, hiện ngay trên trang
const DEACTIVATE_ERRORS: Record<string, string> = {
  CANNOT_DEACTIVATE_SELF: 'Bạn không thể tự khóa tài khoản của mình.',
  LAST_ADMIN: 'Đây là quản trị viên cuối cùng đang hoạt động, không thể khóa.',
}

// ADMIN quản lý mọi tài khoản; MANAGER chỉ xem thành viên nhóm mình (route đã chặn SALE, DESIGNER)
export default function UsersPage() {
  const { data: currentUser } = useCurrentUser()
  const canManage = currentUser?.role === 'ADMIN'

  const filters = useUrlFilters()
  const q = filters.get('q')
  const role = ROLES.find((r) => r === filters.get('role'))
  const teamId = filters.get('teamId')
  const active = filters.get('active')
  const search = useSearchInput(q, (value) => filters.update({ q: value || undefined }))

  const { data, isPending, isError, isPlaceholderData, refetch } = useUsers({
    q: q || undefined,
    role,
    teamId: teamId ? Number(teamId) : undefined,
    active: active === '' ? undefined : active === 'true',
    page: filters.page,
    size: PAGE_SIZE,
  })
  const { data: teams } = useTeams(ALL_TEAMS)
  const teamOptions = (teams?.content ?? []).map((t) => ({ value: String(t.id), label: t.name }))

  const [formUser, setFormUser] = useState<User | null | undefined>(undefined)
  const [resetUser, setResetUser] = useState<User | null>(null)
  const [deactivating, setDeactivating] = useState<User | null>(null)
  const setActive = useSetUserActive()

  const toggleActive = (user: User) => {
    setActive.reset()
    if (user.active) setDeactivating(user)
    else setActive.mutate({ id: user.id, active: true })
  }
  const confirmDeactivate = () => {
    if (!deactivating) return
    setActive.mutate(
      { id: deactivating.id, active: false },
      { onSettled: () => setDeactivating(null) },
    )
  }
  const activeError = setActive.isError
    ? (DEACTIVATE_ERRORS[getProblemDetail(setActive.error)?.code ?? ''] ??
      'Không đổi được trạng thái tài khoản.')
    : null

  const hasFilters = !!(q || role || teamId || active)
  const clearFilters = () => {
    search.reset()
    filters.clear()
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Nhân viên"
        description={
          canManage ? 'Tài khoản đăng nhập của nhân viên' : 'Thành viên các nhóm bạn quản lý'
        }
        actions={
          canManage && (
            <Button onClick={() => setFormUser(null)}>
              <Plus />
              Thêm nhân viên
            </Button>
          )
        }
      />

      {activeError && (
        <p role="alert" className="text-destructive text-sm">
          {activeError}
        </p>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <UserFilters
            keyword={search.keyword}
            role={role ?? ''}
            teamId={teamId}
            active={active}
            teamOptions={teamOptions}
            onKeywordChange={search.change}
            onRoleChange={(value) => filters.update({ role: value || undefined })}
            onTeamChange={(value) => filters.update({ teamId: value || undefined })}
            onActiveChange={(value) => filters.update({ active: value || undefined })}
          />

          {isPending ? (
            <LoadingState label="Đang tải danh sách nhân viên..." />
          ) : isError ? (
            <ErrorState
              message="Không tải được danh sách nhân viên."
              onRetry={() => void refetch()}
            />
          ) : data.content.length === 0 ? (
            <EmptyState
              title={hasFilters ? 'Không có nhân viên phù hợp' : 'Chưa có nhân viên nào'}
              action={
                hasFilters && (
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Xóa bộ lọc
                  </Button>
                )
              }
            />
          ) : (
            <>
              <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
                <UserTable
                  users={data.content}
                  canManage={canManage}
                  onEdit={setFormUser}
                  onResetPassword={setResetUser}
                  onToggleActive={toggleActive}
                />
              </div>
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

      {/* undefined: đóng; null: thêm mới; có nhân viên: sửa */}
      <UserFormDialog
        open={formUser !== undefined}
        onOpenChange={(open) => !open && setFormUser(undefined)}
        user={formUser ?? undefined}
      />
      <ResetPasswordDialog user={resetUser} onClose={() => setResetUser(null)} />
      <ConfirmDialog
        open={!!deactivating}
        onOpenChange={(open) => !open && setDeactivating(null)}
        title={`Khóa tài khoản ${deactivating?.fullName ?? ''}?`}
        description="Nhân viên sẽ không đăng nhập được nữa và bị đăng xuất khỏi mọi thiết bị. Có thể mở khóa lại sau."
        confirmLabel="Khóa tài khoản"
        onConfirm={confirmDeactivate}
        pending={setActive.isPending}
      />
    </div>
  )
}
