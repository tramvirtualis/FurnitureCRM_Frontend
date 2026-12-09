// Khớp DTO bên backend (module inventory)

export interface Warehouse {
  id: number
  // Đã chuẩn hóa về chữ in hoa
  code: string
  name: string
  address: string | null
  // null: kho tổng, không thuộc chi nhánh nào
  storeId: number | null
  storeName: string | null
  // false: đã ngừng dùng, không nhập xuất được nữa
  active: boolean
  createdAt: string
  updatedAt: string
}

export interface WarehouseRequest {
  code: string
  name: string
  address: string | null
  storeId: number | null
}

export interface WarehouseSearchParams {
  active?: boolean
  storeId?: number
  page: number
  size: number
}

// Tồn của một biến thể tại một kho; thông tin sản phẩm null nếu biến thể đã bị xóa
export interface InventoryItem {
  warehouseId: number
  warehouseName: string
  variantId: number
  productId: number | null
  productName: string | null
  sku: string | null
  variantName: string | null
  onHand: number
  reserved: number
  // onHand - reserved
  available: number
  updatedAt: string
}

export interface InventorySearchParams {
  warehouseId?: number
  variantId?: number
  q?: string
  page: number
  size: number
}

// Khớp CHECK constraint của bảng stock_movements
export const MOVEMENT_TYPES = [
  'RECEIPT',
  'ISSUE',
  'ADJUSTMENT',
  'TRANSFER_OUT',
  'TRANSFER_IN',
  'REVERSAL',
  'SALE',
] as const
export type StockMovementType = (typeof MOVEMENT_TYPES)[number]

export interface StockMovement {
  id: number
  type: StockMovementType
  warehouseId: number
  warehouseName: string
  variantId: number
  productName: string | null
  sku: string | null
  variantName: string | null
  // Dương là tăng tồn, âm là giảm
  quantity: number
  onHandAfter: number
  note: string | null
  reversalOfId: number | null
  createdById: number
  createdByName: string | null
  createdAt: string
}

export interface StockMovementSearchParams {
  warehouseId?: number
  variantId?: number
  page: number
  size: number
}

// Nhập kho và xuất kho; xuất kho bắt buộc có note
export interface StockMovementRequest {
  warehouseId: number
  variantId: number
  quantity: number
  note: string | null
}

export interface StockAdjustmentRequest {
  warehouseId: number
  variantId: number
  countedQuantity: number
  note: string
}

export interface StockTransferRequest {
  fromWarehouseId: number
  toWarehouseId: number
  variantId: number
  quantity: number
  note: string | null
}
