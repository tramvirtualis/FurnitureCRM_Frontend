import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  approveMilestone,
  cancelProject,
  changeProjectStage,
  createProject,
  getProject,
  getProjectBoard,
  requestRevision,
  searchProjects,
  updateProject,
} from './api'
import type {
  DesignMilestone,
  Project,
  ProjectRequest,
  ProjectSearchParams,
  ProjectStage,
  ProjectType,
} from './types'

export const projectKeys = {
  all: ['projects'] as const,
  lists: () => [...projectKeys.all, 'list'] as const,
  list: (params: ProjectSearchParams) => [...projectKeys.lists(), params] as const,
  boards: () => [...projectKeys.all, 'board'] as const,
  board: (type: ProjectType, storeId?: number) =>
    [...projectKeys.boards(), type, storeId ?? 'all'] as const,
  detail: (id: number) => [...projectKeys.all, 'detail', id] as const,
}

export function useProjects(params: ProjectSearchParams, enabled = true) {
  return useQuery({
    queryKey: projectKeys.list(params),
    queryFn: () => searchProjects(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function useProjectBoard(type: ProjectType, storeId?: number) {
  return useQuery({
    queryKey: projectKeys.board(type, storeId),
    queryFn: () => getProjectBoard(type, storeId),
    placeholderData: keepPreviousData,
  })
}

export function useProject(id: number, enabled = true) {
  return useQuery({ queryKey: projectKeys.detail(id), queryFn: () => getProject(id), enabled })
}

// Lưu dự án mới nhất vào cache chi tiết; danh sách, bảng và số liệu tổng quan làm mới
function useOnProjectSaved() {
  const queryClient = useQueryClient()
  return (project: Project) => {
    queryClient.setQueryData(projectKeys.detail(project.id), project)
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: projectKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: projectKeys.boards() }),
      queryClient.invalidateQueries({ queryKey: ['dashboard'] }),
    ])
  }
}

export function useCreateProject() {
  const onSaved = useOnProjectSaved()
  return useMutation({ mutationFn: createProject, onSuccess: onSaved })
}

export function useUpdateProject(id: number) {
  const onSaved = useOnProjectSaved()
  return useMutation({
    mutationFn: (body: ProjectRequest) => updateProject(id, body),
    onSuccess: onSaved,
  })
}

export function useChangeProjectStage() {
  const onSaved = useOnProjectSaved()
  return useMutation({
    mutationFn: ({
      id,
      stage,
      note,
      warrantyUntil,
    }: {
      id: number
      stage: ProjectStage
      note?: string | null
      warrantyUntil?: string | null
    }) => changeProjectStage(id, stage, note ?? null, warrantyUntil ?? null),
    onSuccess: onSaved,
  })
}

export function useCancelProject() {
  const onSaved = useOnProjectSaved()
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => cancelProject(id, reason),
    onSuccess: onSaved,
  })
}

// Duyệt hoặc yêu cầu sửa một mốc thiết kế; trả về dự án mới nhất kèm trạng thái các mốc
export function useRecordMilestone() {
  const onSaved = useOnProjectSaved()
  return useMutation({
    mutationFn: ({
      id,
      milestone,
      action,
      note,
    }: {
      id: number
      milestone: DesignMilestone
      action: 'approve' | 'revise'
      note?: string | null
    }) =>
      action === 'approve'
        ? approveMilestone(id, milestone, note ?? null)
        : requestRevision(id, milestone, note ?? ''),
    onSuccess: onSaved,
  })
}
