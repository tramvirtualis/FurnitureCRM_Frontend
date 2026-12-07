import { apiClient } from '@/lib/apiClient'
import type { Page } from '@/types/api'
import type {
  InventoryItem,
  InventorySearchParams,
  StockAdjustmentRequest,
  StockMovement,
  StockMovementRequest,
  StockMovementSearchParams,
  StockTransferRequest,
  Warehouse,
  WarehouseRequest,
  WarehouseSearchParams,
} from './types'

export async function searchWarehouses(params: WarehouseSearchParams): Promise<Page<Warehouse>> {
  const { data } = await apiClient.get<Page<Warehouse>>('/warehouses', { params })
  return data
}

export async function createWarehouse(body: WarehouseRequest): Promise<Warehouse> {
  const { data } = await apiClient.post<Warehouse>('/warehouses', body)
  return data
}

export async function updateWarehouse(id: number, body: WarehouseRequest): Promise<Warehouse> {
  const { data } = await apiClient.put<Warehouse>(`/warehouses/${id}`, body)
  return data
}

export async function deactivateWarehouse(id: number): Promise<Warehouse> {
  const { data } = await apiClient.post<Warehouse>(`/warehouses/${id}/deactivate`)
  return data
}

export async function activateWarehouse(id: number): Promise<Warehouse> {
  const { data } = await apiClient.post<Warehouse>(`/warehouses/${id}/activate`)
  return data
}

export async function searchInventories(
  params: InventorySearchParams,
): Promise<Page<InventoryItem>> {
  const { data } = await apiClient.get<Page<InventoryItem>>('/inventories', { params })
  return data
}

export async function searchMovements(
  params: StockMovementSearchParams,
): Promise<Page<StockMovement>> {
  const { data } = await apiClient.get<Page<StockMovement>>('/stock-movements', { params })
  return data
}

export async function receiveStock(body: StockMovementRequest): Promise<StockMovement> {
  const { data } = await apiClient.post<StockMovement>('/stock-movements/receipts', body)
  return data
}

export async function issueStock(body: StockMovementRequest): Promise<StockMovement> {
  const { data } = await apiClient.post<StockMovement>('/stock-movements/issues', body)
  return data
}

export async function adjustStock(body: StockAdjustmentRequest): Promise<StockMovement> {
  const { data } = await apiClient.post<StockMovement>('/stock-movements/adjustments', body)
  return data
}

// Trả về phiếu xuất ở kho đi rồi phiếu nhập ở kho đến
export async function transferStock(body: StockTransferRequest): Promise<StockMovement[]> {
  const { data } = await apiClient.post<StockMovement[]>('/stock-movements/transfers', body)
  return data
}

export async function reverseMovement(id: number, note: string | null): Promise<StockMovement> {
  const { data } = await apiClient.post<StockMovement>(`/stock-movements/${id}/reverse`, { note })
  return data
}
