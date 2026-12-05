import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type { Customer, CustomerRequest, CustomerSearchParams } from './types'

export async function searchCustomers(params: CustomerSearchParams): Promise<Page<Customer>> {
  const { data } = await apiClient.get<Page<Customer>>('/customers', { params })
  return data
}

export async function getCustomer(id: number): Promise<Customer> {
  const { data } = await apiClient.get<Customer>(`/customers/${id}`)
  return data
}

export async function createCustomer(body: CustomerRequest): Promise<Customer> {
  const { data } = await apiClient.post<Customer>('/customers', body)
  return data
}

export async function updateCustomer(id: number, body: CustomerRequest): Promise<Customer> {
  const { data } = await apiClient.put<Customer>(`/customers/${id}`, body)
  return data
}

export async function deleteCustomer(id: number): Promise<void> {
  await apiClient.delete(`/customers/${id}`)
}
