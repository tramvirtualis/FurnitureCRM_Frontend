import { apiClient, AUTH_PATHS } from '@/lib/apiClient'
import type { ChangePasswordRequest, CurrentUser, LoginRequest, TokenResponse } from './types'

export async function login(body: LoginRequest): Promise<TokenResponse> {
  const { data } = await apiClient.post<TokenResponse>(AUTH_PATHS.login, body)
  return data
}

export async function logout(refreshToken: string): Promise<void> {
  await apiClient.post(AUTH_PATHS.logout, { refreshToken })
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const { data } = await apiClient.get<CurrentUser>('/users/me')
  return data
}

// Backend thu hồi mọi phiên cũ và trả cặp token mới cho phiên hiện tại
export async function changePassword(body: ChangePasswordRequest): Promise<TokenResponse> {
  const { data } = await apiClient.post<TokenResponse>('/users/me/password', body)
  return data
}
