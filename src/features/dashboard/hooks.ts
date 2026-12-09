import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getDashboardSummary } from './api'

export const dashboardKeys = {
  summary: (storeId?: number) => ['dashboard', 'summary', storeId ?? 'all'] as const,
}

// Số liệu thay đổi theo từng phiếu thu, đơn; giữ cache 1 phút cho đỡ gọi lại khi chuyển trang qua lại
export function useDashboardSummary({
  storeId,
  enabled = true,
}: {
  storeId?: number
  enabled?: boolean
}) {
  return useQuery({
    queryKey: dashboardKeys.summary(storeId),
    queryFn: () => getDashboardSummary(storeId),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
    enabled,
  })
}
