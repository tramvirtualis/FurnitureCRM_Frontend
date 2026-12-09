import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type {
  Project,
  ProjectBoard,
  ProjectRequest,
  ProjectSearchParams,
  ProjectStage,
  ProjectSummary,
} from './types'

export async function searchProjects(params: ProjectSearchParams): Promise<Page<ProjectSummary>> {
  const { data } = await apiClient.get<Page<ProjectSummary>>('/projects', { params })
  return data
}

export async function getProjectBoard(storeId?: number): Promise<ProjectBoard> {
  const { data } = await apiClient.get<ProjectBoard>('/projects/board', { params: { storeId } })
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

// Chỉ sang giai đoạn liền sau, hoặc lùi về giai đoạn liền trước kèm lý do
export async function changeProjectStage(
  id: number,
  stage: ProjectStage,
  note: string | null,
): Promise<Project> {
  const { data } = await apiClient.post<Project>(`/projects/${id}/stage`, { stage, note })
  return data
}

export async function cancelProject(id: number, reason: string): Promise<Project> {
  const { data } = await apiClient.post<Project>(`/projects/${id}/cancel`, { reason })
  return data
}
