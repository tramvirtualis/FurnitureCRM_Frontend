import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type { Order, OrderRequest, OrderSearchParams, OrderSummary } from './types'

export async function searchOrders(params: OrderSearchParams): Promise<Page<OrderSummary>> {
  const { data } = await apiClient.get<Page<OrderSummary>>('/orders', { params })
  return data
}

export async function getOrder(id: number): Promise<Order> {
  const { data } = await apiClient.get<Order>(`/orders/${id}`)
  return data
}

export async function createOrder(body: OrderRequest): Promise<Order> {
  const { data } = await apiClient.post<Order>('/orders', body)
  return data
}

export async function updateOrder(id: number, body: OrderRequest): Promise<Order> {
  const { data } = await apiClient.put<Order>(`/orders/${id}`, body)
  return data
}

export async function confirmOrder(id: number): Promise<Order> {
  const { data } = await apiClient.post<Order>(`/orders/${id}/confirm`)
  return data
}

export async function deliverOrder(id: number): Promise<Order> {
  const { data } = await apiClient.post<Order>(`/orders/${id}/deliver`)
  return data
}

export async function cancelOrder(id: number, reason: string): Promise<Order> {
  const { data } = await apiClient.post<Order>(`/orders/${id}/cancel`, { reason })
  return data
}
