import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createCustomer, deleteCustomer, getCustomer, searchCustomers, updateCustomer } from './api'
import type { CustomerRequest, CustomerSearchParams } from './types'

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
