import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type { Store, StoreRequest, StoreSearchParams } from './types'

export async function searchStores(params: StoreSearchParams): Promise<Page<Store>> {
  const { data } = await apiClient.get<Page<Store>>('/stores', { params })
  return data
}

export async function createStore(body: StoreRequest): Promise<Store> {
  const { data } = await apiClient.post<Store>('/stores', body)
  return data
}

export async function updateStore(id: number, body: StoreRequest): Promise<Store> {
  const { data } = await apiClient.put<Store>(`/stores/${id}`, body)
  return data
}

export async function deactivateStore(id: number): Promise<Store> {
  const { data } = await apiClient.post<Store>(`/stores/${id}/deactivate`)
  return data
}

export async function activateStore(id: number): Promise<Store> {
  const { data } = await apiClient.post<Store>(`/stores/${id}/activate`)
  return data
}
