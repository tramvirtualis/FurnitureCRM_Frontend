import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { createCustomer, deleteCustomer, getCustomer, searchCustomers, updateCustomer } from './api'
import {
  CUSTOMER_STATUSES,
  type CustomerRequest,
  type CustomerSearchParams,
  type CustomerStatus,
} from './types'

export const customerKeys = {
  all: ['customers'] as const,
  lists: () => [...customerKeys.all, 'list'] as const,
  list: (params: CustomerSearchParams) => [...customerKeys.lists(), params] as const,
  detail: (id: number) => [...customerKeys.all, 'detail', id] as const,
}

// Giữ trang cũ trên màn hình trong lúc tải trang / bộ lọc mới, tránh bảng nhấp nháy
export function useCustomers(params: CustomerSearchParams) {
  return useQuery({
    queryKey: customerKeys.list(params),
    queryFn: () => searchCustomers(params),
    placeholderData: keepPreviousData,
  })
}

// Số khách mỗi trạng thái theo cùng từ khóa và nguồn đang lọc. Mỗi trạng thái một request size=1 lấy
// totalElements: backend vẫn áp phạm vi xem, không tải hết khách về trình duyệt
export function useCustomerStatusCounts(filters: Pick<CustomerSearchParams, 'q' | 'source'>) {
  return useQueries({
    queries: CUSTOMER_STATUSES.map((status) => ({
      queryKey: [...customerKeys.lists(), 'count', { ...filters, status }] as const,
      queryFn: () => searchCustomers({ ...filters, status, page: 0, size: 1 }),
      select: (page: { totalElements: number }) => page.totalElements,
    })),
    combine: (results) => ({
      counts: Object.fromEntries(
        CUSTOMER_STATUSES.map((status, index) => [status, results[index]?.data ?? 0]),
      ) as Record<CustomerStatus, number>,
      isPending: results.some((result) => result.isPending),
      isError: results.some((result) => result.isError),
    }),
  })
}

export function useCustomer(id: number, enabled = true) {
  return useQuery({
    queryKey: customerKeys.detail(id),
    queryFn: () => getCustomer(id),
    enabled,
  })
}

export function useCreateCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: (customer) => {
      queryClient.setQueryData(customerKeys.detail(customer.id), customer)
      return queryClient.invalidateQueries({ queryKey: customerKeys.lists() })
    },
  })
}

export function useUpdateCustomer(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (body: CustomerRequest) => updateCustomer(id, body),
    onSuccess: (customer) => {
      queryClient.setQueryData(customerKeys.detail(id), customer)
      return queryClient.invalidateQueries({ queryKey: customerKeys.lists() })
    },
  })
}

export function useDeleteCustomer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCustomer,
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: customerKeys.detail(id) })
      return queryClient.invalidateQueries({ queryKey: customerKeys.lists() })
    },
  })
}
