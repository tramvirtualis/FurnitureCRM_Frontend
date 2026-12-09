// Khớp DTO bên backend (module order)

// Khớp CHECK constraint của bảng orders
export const ORDER_STATUSES = ['DRAFT', 'CONFIRMED', 'DELIVERED', 'CANCELLED'] as const
export type OrderStatus = (typeof ORDER_STATUSES)[number]

// SKU, tên, giá là bản chụp lúc lưu đơn
export interface OrderLine {
  id: number
  variantId: number
  warehouseId: number
  warehouseName: string | null
  sku: string
  productName: string
  variantName: string
  unitPrice: number
  quantity: number
  discount: number
  // unitPrice x quantity - discount
  lineTotal: number
}

export interface Order {
  id: number
  // Mã hiển thị, ví dụ DH000123
  code: string
  customerId: number
  // null nếu khách đã bị xóa
  customerName: string | null
  ownerId: number
  ownerName: string | null
  // Chi nhánh bán đơn
  storeId: number
  storeName: string | null
  status: OrderStatus
  subtotal: number
  discount: number
  // subtotal - discount, do backend tính
  total: number
  note: string | null
  cancelReason: string | null
  lines: OrderLine[]
  createdById: number
  createdByName: string | null
  confirmedAt: string | null
  deliveredAt: string | null
  cancelledAt: string | null
  createdAt: string
  updatedAt: string
}

// Một dòng trong danh sách đơn, không kèm dòng hàng
export interface OrderSummary {
  id: number
  code: string
  customerId: number
  customerName: string | null
  ownerId: number
  ownerName: string | null
  // Chi nhánh bán đơn
  storeId: number
  storeName: string | null
  status: OrderStatus
  total: number
  createdAt: string
  updatedAt: string
}

// Không gửi giá: backend lấy giá biến thể lúc lưu và tự tính tiền
export interface OrderLineRequest {
  variantId: number
  warehouseId: number
  quantity: number
  discount: number
}

export interface OrderRequest {
  customerId: number
  // null: lấy chi nhánh của nhóm sale phụ trách (sửa đơn thì giữ nguyên)
  storeId: number | null
  discount: number
  note: string | null
  lines: OrderLineRequest[]
}

// Query string của GET /orders; page bắt đầu từ 0
export interface OrderSearchParams {
  status?: OrderStatus
  customerId?: number
  storeId?: number
  page: number
  size: number
}
