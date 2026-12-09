import type { Option } from '@/components/common/OptionSelect'
import type { Role } from '@/features/auth'

// Chỉ ADMIN thêm, sửa, ngừng hoạt động chi nhánh; ai cũng xem được
export const canManageStores = (role: Role | undefined) => role === 'ADMIN'

// Lỗi chi nhánh từ backend, dùng chung cho form nhóm, kho, đơn, dự án
export const STORE_ERRORS = {
  INVALID_STORE: { field: 'storeId', message: 'Chi nhánh không tồn tại hoặc đã ngừng hoạt động.' },
  STORE_REQUIRED: {
    field: 'storeId',
    message: 'Không xác định được chi nhánh từ nhóm của sale phụ trách; hãy chọn chi nhánh.',
  },
} as const

/**
 * Ô chọn chỉ có chi nhánh đang hoạt động; bản ghi đang gắn với chi nhánh đã ngừng vẫn cần hiện tên chi nhánh đó
 * (giữ nguyên thì backend vẫn cho lưu).
 */
export function withCurrentStore(
  options: Option[],
  storeId: number | null | undefined,
  storeName: string | null | undefined,
): Option[] {
  if (!storeId || options.some((option) => option.value === String(storeId))) return options
  return [{ value: String(storeId), label: `${storeName ?? `#${storeId}`} (đã ngừng)` }, ...options]
}
