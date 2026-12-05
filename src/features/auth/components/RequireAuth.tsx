import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuthStore } from '@/stores/authStore'

// Chưa đăng nhập thì về /login, nhớ trang đang mở để đăng nhập xong quay lại
export default function RequireAuth({ children }: { children: ReactNode }) {
  const accessToken = useAuthStore((s) => s.accessToken)
  const location = useLocation()

  if (!accessToken) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return children
}
