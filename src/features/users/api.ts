import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type { CreateUserRequest, UpdateUserRequest, User, UserSearchParams } from './types'

export async function searchUsers(params: UserSearchParams): Promise<Page<User>> {
  const { data } = await apiClient.get<Page<User>>('/users', { params })
  return data
}

export async function createUser(body: CreateUserRequest): Promise<User> {
  const { data } = await apiClient.post<User>('/users', body)
  return data
}

export async function updateUser(id: number, body: UpdateUserRequest): Promise<User> {
  const { data } = await apiClient.put<User>(`/users/${id}`, body)
  return data
}

export async function deactivateUser(id: number): Promise<User> {
  const { data } = await apiClient.post<User>(`/users/${id}/deactivate`)
  return data
}

export async function activateUser(id: number): Promise<User> {
  const { data } = await apiClient.post<User>(`/users/${id}/activate`)
  return data
}

export async function resetUserPassword(id: number, newPassword: string): Promise<void> {
  await apiClient.post(`/users/${id}/reset-password`, { newPassword })
}
