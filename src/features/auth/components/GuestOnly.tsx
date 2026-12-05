import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuthStore } from '@/stores/authStore'

// Trang chỉ dành cho người chưa đăng nhập (/login). Đã có token thì chuyển về trang định vào trước đó
export default function GuestOnly({ children }: { children: ReactNode }) {
  const accessToken = useAuthStore((s) => s.accessToken)
  const location = useLocation()

  if (accessToken) return <Navigate to={redirectTarget(location.state)} replace />
  return children
}

function redirectTarget(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const from = state.from
    if (typeof from === 'string' && from.startsWith('/') && from !== '/login') return from
  }
  return '/'
}
