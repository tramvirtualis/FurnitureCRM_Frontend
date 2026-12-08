import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { router } from '@/app/router'
import { queryClient } from '@/lib/queryClient'
import { useApplyTheme } from '@/theme/useApplyTheme'

// Bọc toàn app: TanStack Query cho dữ liệu server, React Router cho điều hướng; gắn theme đã chọn
export default function AppProviders() {
  useApplyTheme()
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
