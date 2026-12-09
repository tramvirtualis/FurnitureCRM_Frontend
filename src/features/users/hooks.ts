import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { currentUserQueryKey } from '@/features/auth/hooks'
import {
  activateUser,
  createUser,
  deactivateUser,
  resetUserPassword,
  searchUsers,
  updateUser,
} from './api'
import type { UpdateUserRequest, UserSearchParams } from './types'

export const userKeys = {
  all: ['users'] as const,
  list: (params: UserSearchParams) => [...userKeys.all, 'list', params] as const,
}

export function useUsers(params: UserSearchParams, enabled = true) {
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => searchUsers(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

// Ô chọn người: lấy một trang tối đa (100) nhân viên đang hoạt động, sắp theo tên
const ACTIVE_USERS: UserSearchParams = { active: true, page: 0, size: 100 }

// Người được giao khách: SALE hoặc MANAGER đang hoạt động (khớp luật backend).
// MANAGER chỉ nhận về người trong nhóm mình vì backend đã lọc theo phạm vi.
export function useAssignableOwners(enabled = true) {
  return useQuery({
    queryKey: userKeys.list(ACTIVE_USERS),
    queryFn: () => searchUsers(ACTIVE_USERS),
    select: (page) => page.content.filter((u) => u.role === 'SALE' || u.role === 'MANAGER'),
    enabled,
  })
}

// Ứng viên trưởng nhóm: MANAGER đang hoạt động
export function useManagerOptions(enabled = true) {
  const params: UserSearchParams = { ...ACTIVE_USERS, role: 'MANAGER' }
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => searchUsers(params),
    select: (page) => page.content,
    enabled,
  })
}

// Nhà thiết kế đang hoạt động, để giao cho dự án
export function useDesignerOptions(enabled = true) {
  const params: UserSearchParams = { ...ACTIVE_USERS, role: 'DESIGNER' }
  return useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => searchUsers(params),
    select: (page) => page.content,
    enabled,
  })
}

// Sửa nhân viên làm đổi số thành viên / trưởng nhóm hiển thị ở danh sách nhóm,
// và đổi tên, nhóm ở thanh trên nếu ADMIN sửa chính mình
function useInvalidateUsersAndTeams() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: userKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['teams'] }),
      queryClient.invalidateQueries({ queryKey: currentUserQueryKey }),
    ])
}

export function useCreateUser() {
  const invalidate = useInvalidateUsersAndTeams()
  return useMutation({ mutationFn: createUser, onSuccess: invalidate })
}

export function useUpdateUser(id: number) {
  const invalidate = useInvalidateUsersAndTeams()
  return useMutation({
    mutationFn: (body: UpdateUserRequest) => updateUser(id, body),
    onSuccess: invalidate,
  })
}

export function useSetUserActive() {
  const invalidate = useInvalidateUsersAndTeams()
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      active ? activateUser(id) : deactivateUser(id),
    onSuccess: invalidate,
  })
}

export function useResetUserPassword() {
  return useMutation({
    mutationFn: ({ id, newPassword }: { id: number; newPassword: string }) =>
      resetUserPassword(id, newPassword),
  })
}
