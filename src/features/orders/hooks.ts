import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  cancelOrder,
  confirmOrder,
  createOrder,
  deliverOrder,
  getOrder,
  searchOrders,
  updateOrder,
} from './api'
import type { Order, OrderRequest, OrderSearchParams } from './types'

export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (params: OrderSearchParams) => [...orderKeys.lists(), params] as const,
  detail: (id: number) => [...orderKeys.all, 'detail', id] as const,
}

export function useOrders(params: OrderSearchParams) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => searchOrders(params),
    placeholderData: keepPreviousData,
  })
}

export function useOrder(id: number, enabled = true) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => getOrder(id),
    enabled,
  })
}

// Lưu đơn mới nhất vào cache chi tiết, làm mới danh sách và tình hình thu tiền (tổng tiền, trạng thái đơn đổi).
// Xác nhận, giao, hủy còn làm đổi tồn kho và thẻ kho
function useOnOrderSaved({ touchesStock = false } = {}) {
  const queryClient = useQueryClient()
  return (order: Order) => {
    queryClient.setQueryData(orderKeys.detail(order.id), order)
    return Promise.all([
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() }),
      queryClient.invalidateQueries({ queryKey: ['payments', 'order', order.id] }),
      ...(touchesStock
        ? [
            queryClient.invalidateQueries({ queryKey: ['inventories'] }),
            queryClient.invalidateQueries({ queryKey: ['stock-movements'] }),
          ]
        : []),
    ])
  }
}

export function useCreateOrder() {
  const onSaved = useOnOrderSaved()
  return useMutation({ mutationFn: createOrder, onSuccess: onSaved })
}

export function useUpdateOrder(id: number) {
  const onSaved = useOnOrderSaved()
  return useMutation({
    mutationFn: (body: OrderRequest) => updateOrder(id, body),
    onSuccess: onSaved,
  })
}

export function useConfirmOrder() {
  const onSaved = useOnOrderSaved({ touchesStock: true })
  return useMutation({ mutationFn: confirmOrder, onSuccess: onSaved })
}

export function useDeliverOrder() {
  const onSaved = useOnOrderSaved({ touchesStock: true })
  return useMutation({ mutationFn: deliverOrder, onSuccess: onSaved })
}

export function useCancelOrder() {
  const onSaved = useOnOrderSaved({ touchesStock: true })
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => cancelOrder(id, reason),
    onSuccess: onSaved,
  })
}
