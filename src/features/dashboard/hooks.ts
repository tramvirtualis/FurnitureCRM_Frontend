import { useQuery } from '@tanstack/react-query'
import { getDashboardSummary } from './api'

export const dashboardKeys = {
  summary: ['dashboard', 'summary'] as const,
}

// Số liệu thay đổi theo từng phiếu thu, đơn; giữ cache 1 phút cho đỡ gọi lại khi chuyển trang qua lại
export function useDashboardSummary(enabled = true) {
  return useQuery({
    queryKey: dashboardKeys.summary,
    queryFn: getDashboardSummary,
    staleTime: 60_000,
    enabled,
  })
}
