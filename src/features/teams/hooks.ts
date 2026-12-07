import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { currentUserQueryKey } from '@/features/auth/hooks'
import { createTeam, deleteTeam, searchTeams, updateTeam } from './api'
import type { TeamRequest, TeamSearchParams } from './types'

export const teamKeys = {
  all: ['teams'] as const,
  list: (params: TeamSearchParams) => [...teamKeys.all, 'list', params] as const,
}

// Số nhóm ít nên ô chọn nhóm lấy một trang tối đa (100) là đủ
export const ALL_TEAMS: TeamSearchParams = { page: 0, size: 100 }

export function useTeams(params: TeamSearchParams, enabled = true) {
  return useQuery({
    queryKey: teamKeys.list(params),
    queryFn: () => searchTeams(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

// Đổi nhóm làm đổi tên nhóm / số thành viên hiển thị ở danh sách nhân viên,
// và tên nhóm ở trang Tài khoản nếu người đang đăng nhập thuộc nhóm đó
function useInvalidateTeamsAndUsers() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: teamKeys.all }),
      queryClient.invalidateQueries({ queryKey: ['users'] }),
      queryClient.invalidateQueries({ queryKey: currentUserQueryKey }),
    ])
}

export function useCreateTeam() {
  const invalidate = useInvalidateTeamsAndUsers()
  return useMutation({ mutationFn: createTeam, onSuccess: invalidate })
}

export function useUpdateTeam(id: number) {
  const invalidate = useInvalidateTeamsAndUsers()
  return useMutation({
    mutationFn: (body: TeamRequest) => updateTeam(id, body),
    onSuccess: invalidate,
  })
}

export function useDeleteTeam() {
  const invalidate = useInvalidateTeamsAndUsers()
  return useMutation({ mutationFn: deleteTeam, onSuccess: invalidate })
}
