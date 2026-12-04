import axios, { AxiosError } from 'axios'
import { useAuthStore } from '@/stores/authStore'
import type { ProblemDetail } from '@/types/api'

// Mọi lời gọi backend đi qua client này
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    // Hết phiên hoặc token sai: xóa phiên và đưa về trang đăng nhập
    if (error instanceof AxiosError && error.response?.status === 401) {
      useAuthStore.getState().clearSession()
      if (window.location.pathname !== '/login') window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)

// Lấy ProblemDetail từ lỗi backend (null nếu là lỗi mạng hoặc không đúng dạng)
export function getProblemDetail(error: unknown): ProblemDetail | null {
  if (!(error instanceof AxiosError)) return null
  const data: unknown = error.response?.data
  if (typeof data === 'object' && data !== null && 'code' in data && 'status' in data) {
    return data as ProblemDetail
  }
  return null
}
