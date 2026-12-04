import { NavLink, Outlet, useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/stores/authStore'

type NavItem = { label: string; to?: string }

// Mục chưa có `to` là tính năng chưa làm, hiện mờ để thấy trước bố cục
const NAV_ITEMS: NavItem[] = [
  { label: 'Tổng quan', to: '/' },
  { label: 'Khách hàng' },
  { label: 'Dự án' },
  { label: 'Báo giá' },
  { label: 'Đơn hàng' },
  { label: 'Sản phẩm' },
]

export default function AppLayout() {
  const user = useAuthStore((s) => s.user)
  const clearSession = useAuthStore((s) => s.clearSession)
  const navigate = useNavigate()

  const logout = () => {
    clearSession()
    navigate('/login')
  }

  return (
    <div className="bg-muted/30 flex min-h-screen">
      <aside className="bg-background hidden w-60 shrink-0 border-r md:block">
        <div className="flex h-14 items-center border-b px-5 font-semibold">Furniture CRM</div>
        <nav className="flex flex-col gap-1 p-3">
          {NAV_ITEMS.map((item) =>
            item.to ? (
              <NavLink
                key={item.label}
                to={item.to}
                end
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
            <span className="text-muted-foreground">{user?.fullName ?? 'Chưa đăng nhập'}</span>
            <Button variant="outline" size="sm" onClick={logout}>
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
