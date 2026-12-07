import { Link, NavLink, Outlet } from 'react-router'
import { Button } from '@/components/ui/button'
import { ROLE_LABELS, useCurrentUser, useLogout, type Role } from '@/features/auth'
import { cn } from '@/lib/utils'

// `roles`: chỉ hiện với các vai trò này (không có là ai cũng thấy)
type NavItem = { label: string; to?: string; roles?: readonly Role[] }

// Mục chưa có `to` là tính năng chưa làm, hiện mờ để thấy trước bố cục
const NAV_ITEMS: NavItem[] = [
  { label: 'Tổng quan', to: '/' },
  { label: 'Khách hàng', to: '/customers' },
  { label: 'Dự án' },
  { label: 'Báo giá' },
  { label: 'Đơn hàng', to: '/orders', roles: ['ADMIN', 'MANAGER', 'SALE'] },
  { label: 'Sản phẩm', to: '/products' },
  { label: 'Tồn kho', to: '/inventory' },
  { label: 'Kho', to: '/warehouses', roles: ['ADMIN', 'MANAGER'] },
  { label: 'Nhân viên', to: '/users', roles: ['ADMIN', 'MANAGER'] },
  { label: 'Nhóm', to: '/teams', roles: ['ADMIN', 'MANAGER'] },
]

export default function AppLayout() {
  const { data: user } = useCurrentUser()
  const logout = useLogout()
  const navItems = NAV_ITEMS.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role)),
  )

  return (
    <div className="bg-muted/30 flex min-h-screen">
      <aside className="bg-background hidden w-60 shrink-0 border-r md:block">
        <div className="flex h-14 items-center border-b px-5 font-semibold">Furniture CRM</div>
        <nav className="flex flex-col gap-1 p-3">
          {navItems.map((item) =>
            item.to ? (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'hover:bg-muted rounded-md px-3 py-2 text-sm transition-colors',
                    isActive && 'bg-muted font-medium',
                  )
                }
              >
                {item.label}
              </NavLink>
            ) : (
              <span
                key={item.label}
                className="text-muted-foreground flex items-center justify-between rounded-md px-3 py-2 text-sm"
              >
                {item.label}
                <span className="text-xs">Sắp có</span>
              </span>
            ),
          )}
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background flex h-14 items-center justify-between border-b px-4 md:px-6">
          <span className="font-semibold md:hidden">Furniture CRM</span>
          <div className="ml-auto flex items-center gap-3 text-sm">
            {user && (
              <Link
                to="/account"
                className="hover:bg-muted rounded-md px-2 py-1 text-right leading-tight"
              >
                <span className="block font-medium">{user.fullName}</span>
                <span className="text-muted-foreground block text-xs">
                  {ROLE_LABELS[user.role]}
                </span>
              </Link>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              Đăng xuất
            </Button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
