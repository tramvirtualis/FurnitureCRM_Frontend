// Khớp DTO bên backend (module report, DashboardSummaryResponse)
import type { CustomerSource } from '@/features/customers'
import type { PaymentMethod } from '@/features/payments'

export interface MonthlyAmount {
  // "2026-12"
  month: string
  amount: number
}

export interface MoneyCount {
  amount: number
  orderCount: number
}

export interface LowStockItem {
  variantId: number
  sku: string
  productId: number
  productName: string
  variantName: string
  warehouseId: number
  warehouseName: string
  // Đang có trừ đang giữ
  available: number
}

// Số trong phạm vi người xem (SALE: của mình, MANAGER: của nhóm, ADMIN: cả công ty);
// tồn kho là số chung của công ty. Tiền là tiền thật đã thu: thu trừ hoàn, bỏ phiếu đã hủy
export interface DashboardSummary {
  revenue: {
    // 6 tháng gần nhất, cũ trước, tháng trống là 0
    months: MonthlyAmount[]
    thisMonth: number
    lastMonth: number
  }
  // Tiền thu ròng 6 tháng theo hình thức; đủ mọi hình thức, thứ tự cố định
  revenueByMethod: { method: PaymentMethod; amount: number }[]
  receivables: MoneyCount
  ordersAwaitingDelivery: number
  refundsDue: MoneyCount
  newCustomers: { thisMonth: number; lastMonth: number }
  // Khách đang chăm sóc theo nguồn; đủ mọi nguồn, thứ tự cố định
  customersBySource: { source: CustomerSource; count: number }[]
  lowStock: { threshold: number; count: number; items: LowStockItem[] }
  onboarding: { hasProducts: boolean; hasStock: boolean; hasOrders: boolean }
}
