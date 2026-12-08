import { Menu } from 'lucide-react'
import { useState } from 'react'
import { Outlet } from 'react-router'
import BrandMark from '@/components/brand/BrandMark'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { useCurrentUser } from '@/features/auth'
import { formatDateTime } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useUiStore } from '@/stores/uiStore'
import AppSidebar from './AppSidebar'

export default function AppLayout() {
  const { data: user } = useCurrentUser()
  const [menuOpen, setMenuOpen] = useState(false)
  const collapsed = useUiStore((state) => state.sidebarCollapsed)
  const toggleSidebar = useUiStore((state) => state.toggleSidebar)

  return (
    <div className="flex min-h-screen">
      <aside
        className={cn(
          'sticky top-0 hidden h-screen shrink-0 transition-[width] duration-200 md:block',
          collapsed ? 'w-[4.5rem]' : 'w-64',
        )}
      >
        <AppSidebar user={user} collapsed={collapsed} onToggle={toggleSidebar} />
      </aside>

      {/* Điện thoại, máy tính bảng dọc: thanh bên thành menu trượt */}
      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 gap-0 border-none p-0 md:hidden">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Chọn màn hình cần mở</SheetDescription>
          <AppSidebar user={user} onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="bg-background/85 sticky top-0 z-20 flex h-16 items-center gap-3 border-b px-4 backdrop-blur md:px-8">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label="Mở menu"
            onClick={() => setMenuOpen(true)}
          >
            <Menu />
          </Button>
          <BrandMark className="md:hidden" />
          {user && (
            <p className="font-display text-heading hidden text-xl font-semibold md:block">
              Xin chào, {givenNameOf(user.fullName)}!
            </p>
          )}
          <p className="text-muted-foreground ml-auto hidden text-sm sm:block">
            {formatDateTime(new Date().toISOString(), 'DD/MM/YYYY')}
          </p>
        </header>
        <main className="mx-auto w-full max-w-[1400px] flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

// Người Việt gọi theo tên (chữ cuối): "Nguyễn Thị Lan" → "Lan"
function givenNameOf(fullName: string) {
  const words = fullName.trim().split(/\s+/)
  return words[words.length - 1] ?? fullName
}
