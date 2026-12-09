import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type {
  DesignMilestone,
  Project,
  ProjectBoard,
  ProjectRequest,
  ProjectSearchParams,
  ProjectStage,
  ProjectSummary,
  ProjectType,
} from './types'

export async function searchProjects(params: ProjectSearchParams): Promise<Page<ProjectSummary>> {
  const { data } = await apiClient.get<Page<ProjectSummary>>('/projects', { params })
  return data
}

export async function getProjectBoard(type: ProjectType, storeId?: number): Promise<ProjectBoard> {
  const { data } = await apiClient.get<ProjectBoard>('/projects/board', {
    params: { type, storeId },
  })
  return data
}

export async function getProject(id: number): Promise<Project> {
  const { data } = await apiClient.get<Project>(`/projects/${id}`)
  return data
}

export async function createProject(body: ProjectRequest): Promise<Project> {
  const { data } = await apiClient.post<Project>('/projects', body)
  return data
}

export async function updateProject(id: number, body: ProjectRequest): Promise<Project> {
  const { data } = await apiClient.put<Project>(`/projects/${id}`, body)
  return data
}

// Chỉ sang giai đoạn liền sau, hoặc lùi về giai đoạn liền trước kèm lý do.
// warrantyUntil chỉ dùng khi bàn giao thi công; bỏ trống là 12 tháng
export async function changeProjectStage(
  id: number,
  stage: ProjectStage,
  note: string | null,
  warrantyUntil: string | null = null,
): Promise<Project> {
  const { data } = await apiClient.post<Project>(`/projects/${id}/stage`, {
    stage,
    note,
    warrantyUntil,
  })
  return data
}

// Ghi khách duyệt một mốc thiết kế (chỉ khi dự án đang ở giai đoạn thiết kế)
export async function approveMilestone(
  id: number,
  milestone: DesignMilestone,
  note: string | null,
): Promise<Project> {
  const { data } = await apiClient.post<Project>(
    `/projects/${id}/milestones/${milestone}/approve`,
    { note },
  )
  return data
}

// Ghi khách yêu cầu sửa một mốc; mốc đã duyệt cũng quay về chưa duyệt
export async function requestRevision(
  id: number,
  milestone: DesignMilestone,
  note: string,
): Promise<Project> {
  const { data } = await apiClient.post<Project>(
    `/projects/${id}/milestones/${milestone}/revisions`,
    { note },
  )
  return data
}

export async function cancelProject(id: number, reason: string): Promise<Project> {
  const { data } = await apiClient.post<Project>(`/projects/${id}/cancel`, { reason })
  return data
}
