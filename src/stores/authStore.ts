import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Phiên đăng nhập: chỉ giữ token. Thông tin người dùng là dữ liệu server, lấy bằng useCurrentUser (TanStack Query)
interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  setTokens: (accessToken: string, refreshToken: string) => void
  clearSession: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      setTokens: (accessToken, refreshToken) => set({ accessToken, refreshToken }),
      clearSession: () => set({ accessToken: null, refreshToken: null }),
    }),
    { name: 'furniture-crm-auth' },
  ),
)
