import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type { Team, TeamRequest, TeamSearchParams } from './types'

export async function searchTeams(params: TeamSearchParams): Promise<Page<Team>> {
  const { data } = await apiClient.get<Page<Team>>('/teams', { params })
  return data
}

export async function createTeam(body: TeamRequest): Promise<Team> {
  const { data } = await apiClient.post<Team>('/teams', body)
  return data
}

export async function updateTeam(id: number, body: TeamRequest): Promise<Team> {
  const { data } = await apiClient.put<Team>(`/teams/${id}`, body)
  return data
}

export async function deleteTeam(id: number): Promise<void> {
  await apiClient.delete(`/teams/${id}`)
}
