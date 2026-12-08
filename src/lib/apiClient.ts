import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { queryClient } from '@/lib/queryClient'
import { useAuthStore } from '@/stores/authStore'
import type { ProblemDetail } from '@/types/api'

// Mọi lời gọi backend đi qua client này
export const apiClient = axios.create({
  // Để trống VITE_API_URL thì gọi cùng địa chỉ trang, dev server của Vite chuyển tiếp sang backend
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

// Đường dẫn file backend trả về (ví dụ ảnh sản phẩm /api/v1/product-images/...) tương đối với gốc backend.
// VITE_API_URL là địa chỉ đầy đủ (backend khác origin) thì ghép origin của backend vào
export function assetUrl(path: string): string {
  const base = import.meta.env.VITE_API_URL
  return base && /^https?:\/\//.test(base) ? new URL(path, base).toString() : path
}

export const AUTH_PATHS = {
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
} as const

interface TokenPair {
  accessToken: string
  refreshToken: string
}

type RetryableConfig = InternalAxiosRequestConfig & { _retried?: boolean }

const isAuthEndpoint = (url: string | undefined) =>
  !!url && Object.values(AUTH_PATHS).some((path) => url.endsWith(path))

// Xóa phiên và dữ liệu đã cache; RequireAuth thấy mất token sẽ tự đưa về trang đăng nhập
export function endSession() {
  useAuthStore.getState().clearSession()
  queryClient.clear()
}

// Nhiều request cùng gặp 401 thì chỉ gọi refresh một lần, các request còn lại chờ chung kết quả
let refreshing: Promise<string> | null = null

function refreshAccessToken(): Promise<string> {
  refreshing ??= (async () => {
    const refreshToken = useAuthStore.getState().refreshToken
    if (!refreshToken) throw new Error('Không có refresh token')
    const { data } = await apiClient.post<TokenPair>(AUTH_PATHS.refresh, { refreshToken })
    useAuthStore.getState().setTokens(data.accessToken, data.refreshToken)
    return data.accessToken
  })().finally(() => {
    refreshing = null
  })
  return refreshing
}

apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token && !isAuthEndpoint(config.url)) config.headers.Authorization = `Bearer ${token}`
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (!(error instanceof AxiosError) || error.response?.status !== 401 || !error.config) {
      throw error
    }
    const config: RetryableConfig = error.config
    // 401 của chính API đăng nhập (sai mật khẩu, refresh hỏng) để nơi gọi tự xử lý
    if (isAuthEndpoint(config.url)) throw error

    // Access token hết hạn: làm mới một lần rồi gửi lại request
    if (!config._retried && useAuthStore.getState().refreshToken) {
      config._retried = true
      try {
        const accessToken = await refreshAccessToken()
        config.headers.Authorization = `Bearer ${accessToken}`
        return apiClient(config)
      } catch {
        endSession()
        throw error
      }
    }
    endSession()
    throw error
  },
)

// Lấy ProblemDetail từ lỗi backend (null nếu là lỗi mạng hoặc không đúng dạng)
export function getProblemDetail(error: unknown): ProblemDetail | null {
  if (!(error instanceof AxiosError)) return null
  const data: unknown = error.response?.data
  if (
    typeof data === 'object' &&
    data !== null &&
    'code' in data &&
    typeof data.code === 'string' &&
    'status' in data
  ) {
    return data as ProblemDetail
  }
  return null
}
