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
  // Tiền thu ròng 6 tháng theo chi nhánh, nhiều trước; không theo bộ lọc chi nhánh để luôn so sánh được
  revenueByStore: { storeId: number; storeName: string; amount: number }[]
  receivables: MoneyCount
  ordersAwaitingDelivery: number
  refundsDue: MoneyCount
  newCustomers: { thisMonth: number; lastMonth: number }
  // Khách đang chăm sóc theo nguồn; đủ mọi nguồn, thứ tự cố định
  customersBySource: { source: CustomerSource; count: number }[]
  // Khách tạo trong 6 tháng theo trạng thái hiện tại; số chuyển thành đã mua lấy từ lịch sử trạng thái
  customerFunnel: {
    total: number
    leads: number
    customers: number
    inactive: number
    convertedThisMonth: number
    convertedLastMonth: number
    // null: chưa có lần chuyển đổi nào để đo (khác với 0 ngày)
    avgDaysToConvert: number | null
  }
  // Thời gian xử lý đơn trong 6 tháng (ngày); null khi chưa có đơn để đo
  orderCycle: {
    avgDaysToConfirm: number | null
    confirmedCount: number
    avgDaysToDeliver: number | null
    deliveredCount: number
  }
  // Đơn đã giao trong 6 tháng: tổng phải thu và đã thu
  collection: { billed: number; collected: number; orderCount: number }
  lowStock: { threshold: number; count: number; items: LowStockItem[] }
  onboarding: { hasProducts: boolean; hasStock: boolean; hasOrders: boolean }
}
