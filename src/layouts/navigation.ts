import {
  Boxes,
  FileText,
  FolderKanban,
  LayoutDashboard,
  type LucideIcon,
  Package,
  ShoppingCart,
  Store,
  UserCog,
  Users,
  UsersRound,
  Warehouse,
} from 'lucide-react'
import type { Role } from '@/features/auth'

export type NavItem = {
  label: string
  icon: LucideIcon
  // Chưa có `to` là tính năng chưa làm, hiện mờ để thấy trước bố cục
  to?: string
  // Chỉ hiện với các vai trò này (không có là ai cũng thấy)
  roles?: readonly Role[]
}

export type NavGroup = { label: string; items: NavItem[] }

const MANAGERS = ['ADMIN', 'MANAGER'] as const satisfies readonly Role[]

// Chia theo mảng việc; thêm màn hình mới thì thêm vào đúng nhóm ở đây
export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Bán hàng',
    items: [
      { label: 'Tổng quan', to: '/', icon: LayoutDashboard },
      { label: 'Khách hàng', to: '/customers', icon: Users },
      {
        label: 'Đơn hàng',
        to: '/orders',
        icon: ShoppingCart,
        roles: ['ADMIN', 'MANAGER', 'SALE'],
      },
    ],
  },
  {
    label: 'Dự án',
    items: [
      { label: 'Dự án', to: '/projects', icon: FolderKanban },
      { label: 'Báo giá', icon: FileText },
    ],
  },
  {
    label: 'Hàng hóa',
    items: [
      { label: 'Sản phẩm', to: '/products', icon: Package },
      { label: 'Tồn kho', to: '/inventory', icon: Boxes },
      { label: 'Kho', to: '/warehouses', icon: Warehouse, roles: MANAGERS },
    ],
  },
  {
    label: 'Quản trị',
    items: [
      { label: 'Chi nhánh', to: '/stores', icon: Store, roles: MANAGERS },
      { label: 'Nhân viên', to: '/users', icon: UserCog, roles: MANAGERS },
      { label: 'Nhóm', to: '/teams', icon: UsersRound, roles: MANAGERS },
    ],
  },
]

// Bỏ mục không đúng vai trò, bỏ cả nhóm nếu không còn mục nào
export function navGroupsFor(role: Role | undefined): NavGroup[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || (!!role && item.roles.includes(role))),
  })).filter((group) => group.items.length > 0)
}
