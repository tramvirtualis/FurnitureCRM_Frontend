import { useMutation, useQuery } from '@tanstack/react-query'
import { endSession } from '@/lib/apiClient'
import { useAuthStore } from '@/stores/authStore'
import { changePassword, getCurrentUser, login, logout } from './api'

export const currentUserQueryKey = ['auth', 'me'] as const

export function useCurrentUser() {
  const accessToken = useAuthStore((s) => s.accessToken)
  return useQuery({
    queryKey: currentUserQueryKey,
    queryFn: getCurrentUser,
    enabled: !!accessToken,
    staleTime: 5 * 60_000,
  })
}

// Thành công thì lưu token; GuestOnly thấy có token sẽ tự chuyển vào trang cần đến
export function useLogin() {
  return useMutation({
    mutationFn: login,
    onSuccess: (tokens) =>
      useAuthStore.getState().setTokens(tokens.accessToken, tokens.refreshToken),
  })
}

// Đổi mật khẩu xong thay token cũ (đã bị thu hồi) bằng token mới để không bị đăng xuất
export function useChangePassword() {
  return useMutation({
    mutationFn: changePassword,
    onSuccess: (tokens) =>
      useAuthStore.getState().setTokens(tokens.accessToken, tokens.refreshToken),
  })
}

// Luôn xóa phiên ở máy dù gọi API đăng xuất có lỗi (mất mạng, token đã hết hạn)
export function useLogout() {
  return useMutation({
    mutationFn: async () => {
      const refreshToken = useAuthStore.getState().refreshToken
      if (refreshToken) await logout(refreshToken)
    },
    onSettled: () => endSession(),
  })
}
