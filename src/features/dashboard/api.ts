import { apiClient } from '@/lib/apiClient'
import type { DashboardSummary } from './types'

// storeId: chỉ tính số liệu của chi nhánh đó; bỏ trống là mọi chi nhánh
export async function getDashboardSummary(storeId?: number): Promise<DashboardSummary> {
  const { data } = await apiClient.get<DashboardSummary>('/dashboard/summary', {
    params: { storeId },
  })
  return data
}
