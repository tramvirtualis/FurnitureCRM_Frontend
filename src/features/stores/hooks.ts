import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { activateStore, createStore, deactivateStore, searchStores, updateStore } from './api'
import type { StoreRequest, StoreSearchParams } from './types'

export const storeKeys = {
  all: ['stores'] as const,
  list: (params: StoreSearchParams) => [...storeKeys.all, 'list', params] as const,
}

export function useStores(params: StoreSearchParams) {
  return useQuery({
    queryKey: storeKeys.list(params),
    queryFn: () => searchStores(params),
    placeholderData: keepPreviousData,
  })
}

// Ô chọn chi nhánh: số chi nhánh ít nên lấy một trang tối đa (100); mặc định chỉ chi nhánh đang hoạt động.
// Bộ lọc danh sách thì lấy cả chi nhánh đã ngừng để xem lại dữ liệu cũ
const ALL_STORES: StoreSearchParams = { page: 0, size: 100 }
const ACTIVE_STORES: StoreSearchParams = { ...ALL_STORES, active: true }

export function useStoreOptions({ includeInactive = false, enabled = true } = {}) {
  const params = includeInactive ? ALL_STORES : ACTIVE_STORES
  return useQuery({
    queryKey: storeKeys.list(params),
    queryFn: () => searchStores(params),
    select: (page) => page.content.map((s) => ({ value: String(s.id), label: s.name })),
    enabled,
  })
}

// Tên chi nhánh hiện ở nhóm, kho, đơn, dự án và trang tổng quan
function useInvalidateStores() {
  const queryClient = useQueryClient()
  return () =>
    Promise.all(
      ['stores', 'teams', 'warehouses', 'orders', 'projects', 'dashboard'].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    )
}

export function useCreateStore() {
  const invalidate = useInvalidateStores()
  return useMutation({ mutationFn: createStore, onSuccess: invalidate })
}

export function useUpdateStore(id: number) {
  const invalidate = useInvalidateStores()
  return useMutation({
    mutationFn: (body: StoreRequest) => updateStore(id, body),
    onSuccess: invalidate,
  })
}

export function useSetStoreActive() {
  const invalidate = useInvalidateStores()
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      active ? activateStore(id) : deactivateStore(id),
    onSuccess: invalidate,
  })
}
