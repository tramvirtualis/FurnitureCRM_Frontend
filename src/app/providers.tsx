import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { router } from '@/app/router'
import { queryClient } from '@/lib/queryClient'

// Bọc toàn app: TanStack Query cho dữ liệu server, React Router cho điều hướng
export default function AppProviders() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
