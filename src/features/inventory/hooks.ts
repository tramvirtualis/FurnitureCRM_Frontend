import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  activateWarehouse,
  adjustStock,
  createWarehouse,
  deactivateWarehouse,
  issueStock,
  receiveStock,
  reverseMovement,
  searchInventories,
  searchMovements,
  searchWarehouses,
  transferStock,
  updateWarehouse,
} from './api'
import type {
  InventorySearchParams,
  StockMovementSearchParams,
  WarehouseRequest,
  WarehouseSearchParams,
} from './types'

export const warehouseKeys = {
  all: ['warehouses'] as const,
  list: (params: WarehouseSearchParams) => [...warehouseKeys.all, 'list', params] as const,
}

export const inventoryKeys = {
  all: ['inventories'] as const,
  list: (params: InventorySearchParams) => [...inventoryKeys.all, 'list', params] as const,
}

export const movementKeys = {
  all: ['stock-movements'] as const,
  list: (params: StockMovementSearchParams) => [...movementKeys.all, 'list', params] as const,
}

export function useWarehouses(params: WarehouseSearchParams) {
  return useQuery({
    queryKey: warehouseKeys.list(params),
    queryFn: () => searchWarehouses(params),
    placeholderData: keepPreviousData,
  })
}

// Ô chọn kho: số kho ít nên lấy một trang tối đa (100); mặc định chỉ kho đang dùng
const ALL_WAREHOUSES: WarehouseSearchParams = { page: 0, size: 100 }
const ACTIVE_WAREHOUSES: WarehouseSearchParams = { ...ALL_WAREHOUSES, active: true }

export function useWarehouseOptions({ includeInactive = false, enabled = true } = {}) {
  const params = includeInactive ? ALL_WAREHOUSES : ACTIVE_WAREHOUSES
  return useQuery({
    queryKey: warehouseKeys.list(params),
    queryFn: () => searchWarehouses(params),
    select: (page) => page.content.map((w) => ({ value: String(w.id), label: w.name })),
    enabled,
  })
}

export function useInventories(params: InventorySearchParams) {
  return useQuery({
    queryKey: inventoryKeys.list(params),
    queryFn: () => searchInventories(params),
    placeholderData: keepPreviousData,
  })
}

export function useMovements(params: StockMovementSearchParams) {
  return useQuery({
    queryKey: movementKeys.list(params),
    queryFn: () => searchMovements(params),
    placeholderData: keepPreviousData,
  })
}

function useInvalidateWarehouses() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: warehouseKeys.all })
}

export function useCreateWarehouse() {
  const invalidate = useInvalidateWarehouses()
  return useMutation({ mutationFn: createWarehouse, onSuccess: invalidate })
}

export function useUpdateWarehouse(id: number) {
  const invalidate = useInvalidateWarehouses()
  return useMutation({
    mutationFn: (body: WarehouseRequest) => updateWarehouse(id, body),
    onSuccess: invalidate,
  })
}

export function useSetWarehouseActive() {
  const invalidate = useInvalidateWarehouses()
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      active ? activateWarehouse(id) : deactivateWarehouse(id),
    onSuccess: invalidate,
  })
}

// Phiếu kho nào cũng làm đổi số tồn và thẻ kho
function useInvalidateStock() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: inventoryKeys.all }),
      queryClient.invalidateQueries({ queryKey: movementKeys.all }),
    ])
}

export function useReceiveStock() {
  const invalidate = useInvalidateStock()
  return useMutation({ mutationFn: receiveStock, onSuccess: invalidate })
}

export function useIssueStock() {
  const invalidate = useInvalidateStock()
  return useMutation({ mutationFn: issueStock, onSuccess: invalidate })
}

export function useAdjustStock() {
  const invalidate = useInvalidateStock()
  return useMutation({ mutationFn: adjustStock, onSuccess: invalidate })
}

export function useTransferStock() {
  const invalidate = useInvalidateStock()
  return useMutation({ mutationFn: transferStock, onSuccess: invalidate })
}

export function useReverseMovement() {
  const invalidate = useInvalidateStock()
  return useMutation({
    mutationFn: ({ id, note }: { id: number; note: string | null }) => reverseMovement(id, note),
    onSuccess: invalidate,
  })
}
