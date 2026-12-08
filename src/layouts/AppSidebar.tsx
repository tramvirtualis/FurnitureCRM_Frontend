import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react'
import { Link, NavLink } from 'react-router'
import BrandIcon from '@/components/brand/BrandIcon'
import BrandMark from '@/components/brand/BrandMark'
import RidgeLines from '@/components/brand/RidgeLines'
import { ROLE_LABELS, useLogout, type CurrentUser } from '@/features/auth'
import { cn } from '@/lib/utils'
import { navGroupsFor, type NavItem } from './navigation'

type Props = {
  // Chưa tải xong thì chỉ hiện các mục ai cũng thấy
  user: CurrentUser | undefined
  // Thu gọn: chỉ còn cột icon, tên mục hiện khi rê chuột
  collapsed?: boolean
  // Không có là không cho thu gọn (menu trượt trên điện thoại)
  onToggle?: () => void
  // Menu trượt trên điện thoại đóng lại sau khi chọn trang
  onNavigate?: () => void
}

// Thanh bên: hồ sơ người dùng, menu theo nhóm, đăng xuất ở đáy.
// Dùng chung cho màn hình lớn và menu trượt trên điện thoại
export default function AppSidebar({ user, collapsed = false, onToggle, onNavigate }: Props) {
  const logout = useLogout()

  return (
    <div className="bg-sidebar text-sidebar-foreground relative flex h-full flex-col overflow-hidden whitespace-nowrap">
      <div
        className={cn(
          'border-sidebar-border flex shrink-0 items-center border-b',
          collapsed ? 'flex-col gap-3 py-4' : 'h-16 gap-2.5 pr-3 pl-5',
        )}
      >
        <BrandIcon />
        {!collapsed && <BrandMark tone="light" className="flex-1 text-base" />}
        {onToggle && (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            aria-expanded={!collapsed}
            title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            className="bg-sidebar-accent text-sidebar-accent-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground focus-visible:ring-sidebar-ring flex size-7 items-center justify-center rounded-md transition-colors outline-none focus-visible:ring-2"
          >
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          </button>
        )}
      </div>

      {user && <Profile user={user} collapsed={collapsed} onNavigate={onNavigate} />}

      {/* Lề phải bằng 0 để mục đang mở chạm mép, nối liền vào vùng nội dung.
          Ẩn thanh cuộn: thanh cuộn chen giữa tab và nội dung làm đứt chỗ nối */}
      <nav
        aria-label="Điều hướng chính"
        className="relative z-10 flex-1 scrollbar-none overflow-y-auto py-2 pl-3"
      >
        {navGroupsFor(user?.role).map((group) => (
          <div key={group.label} className="mb-2">
            {collapsed ? (
              <>
                <span className="sr-only">{group.label}</span>
                <div aria-hidden className="border-sidebar-border mx-2 mt-2 mr-5 mb-2 border-t" />
              </>
            ) : (
              <p className="font-display text-sidebar-foreground/55 px-4 pt-2 pb-1 text-xs font-semibold tracking-[0.14em] uppercase">
                {group.label}
              </p>
            )}
            <ul className="flex flex-col gap-1">
              {group.items.map((item) => (
                <li key={item.label}>
                  <NavEntry item={item} collapsed={collapsed} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative z-10 p-3">
        <button
          type="button"
          onClick={() => logout.mutate()}
          disabled={logout.isPending}
          title={collapsed ? 'Đăng xuất' : undefined}
          className={cn(
            'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-sidebar-ring flex w-full items-center gap-3 rounded-full py-2.5 text-sm outline-none focus-visible:ring-2 disabled:opacity-60',
            collapsed ? 'justify-center' : 'px-4',
          )}
        >
          <LogOut className="size-4" aria-hidden />
          <span className={cn(collapsed && 'sr-only')}>Đăng xuất</span>
        </button>
      </div>

      {/* Họa tiết lớp núi chìm dưới đáy, nằm sau nút đăng xuất */}
      <RidgeLines className="absolute inset-x-0 bottom-0 h-24 w-full opacity-20" />
    </div>
  )
}

function Profile({
  user,
  collapsed,
  onNavigate,
}: {
  user: CurrentUser
  collapsed: boolean
  onNavigate?: () => void
}) {
  return (
    <Link
      to="/account"
      onClick={onNavigate}
      title={collapsed ? user.fullName : undefined}
      className={cn(
        'group focus-visible:ring-sidebar-ring flex shrink-0 flex-col items-center gap-1.5 rounded-lg text-center outline-none focus-visible:ring-2',
        collapsed ? 'mx-auto my-3 p-1' : 'mx-3 my-3 px-2 py-2',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'bg-avatar text-avatar-foreground font-display ring-sidebar-primary/35 group-hover:ring-sidebar-primary/70 flex items-center justify-center rounded-full font-bold transition-shadow',
          collapsed ? 'size-9 text-sm ring-2' : 'size-14 text-xl ring-4',
        )}
      >
        {initialsOf(user.fullName)}
      </span>
      <span className={cn(collapsed && 'sr-only')}>
        <span className="text-sidebar-accent-foreground block leading-tight font-medium">
          {user.fullName}
        </span>
        <span className="text-sidebar-foreground/70 block max-w-52 truncate text-xs">
          {user.email}
        </span>
        <span className="bg-sidebar-accent text-sidebar-primary mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-[0.6875rem] font-medium">
          {ROLE_LABELS[user.role]}
        </span>
      </span>
    </Link>
  )
}

function NavEntry({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem
  collapsed: boolean
  onNavigate?: () => void
}) {
  const Icon = item.icon
  const label = <span className={cn(collapsed ? 'sr-only' : 'flex-1')}>{item.label}</span>

  if (!item.to) {
    return (
      <span
        title={collapsed ? `${item.label} (sắp có)` : undefined}
        className={cn(
          'text-sidebar-foreground/40 mr-3 flex items-center gap-3 rounded-full py-2 text-sm',
          collapsed ? 'justify-center' : 'px-4',
        )}
      >
        <Icon className="size-4 shrink-0" aria-hidden />
        {label}
        {!collapsed && <span className="text-[0.6875rem]">Sắp có</span>}
      </span>
    )
  }
  return (
    <NavLink
      to={item.to}
      end={item.to === '/'}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'relative flex items-center gap-3 py-2 text-sm transition-colors outline-none',
          'focus-visible:ring-sidebar-ring focus-visible:ring-2',
          collapsed ? 'justify-center' : 'px-4',
          isActive
            ? // Tab sáng màu nền nội dung, hai góc lõm vẽ ở .nav-tab-active trong index.css.
              // Thu gọn thì chừa lề phải bằng mục thường để icon thẳng cột
              cn(
                'nav-tab-active bg-sidebar-tab text-sidebar-tab-foreground rounded-l-full font-semibold',
                collapsed && 'pr-3',
              )
            : 'hover:bg-sidebar-accent hover:text-sidebar-accent-foreground mr-3 rounded-full',
        )
      }
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {label}
    </NavLink>
  )
}

// "Nguyễn Thị Lan" → "NL": chữ đầu của họ và tên
function initialsOf(fullName: string) {
  const words = fullName.trim().split(/\s+/)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}
