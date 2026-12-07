import type { ReactNode } from 'react'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import { useCurrentUser } from '../hooks'
import type { Role } from '../types'

type Props = { roles: readonly Role[]; children: ReactNode }

// Trang chỉ dành cho một số vai trò. Backend vẫn chặn API; ở đây chỉ để người dùng thấy thông báo rõ ràng
export default function RequireRole({ roles, children }: Props) {
  const { data: user, isPending, isError, refetch } = useCurrentUser()

  if (isPending) return <LoadingState />
  if (isError) return <ErrorState onRetry={() => void refetch()} />
  if (!roles.includes(user.role)) {
    return (
      <EmptyState
        title="Bạn không có quyền xem trang này"
        description="Liên hệ quản trị viên nếu bạn cần quyền truy cập."
      />
    )
  }
  return children
}
