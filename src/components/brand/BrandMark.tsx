import { cn } from '@/lib/utils'

type Props = {
  // Trên nền tối (sidebar) chữ sáng; trên nền sáng chữ navy
  tone?: 'light' | 'dark'
  className?: string
}

// Tên ứng dụng hai tông màu, chữ đứng hẹp
export default function BrandMark({ tone = 'dark', className }: Props) {
  return (
    <span
      className={cn(
        'font-display text-xl leading-none font-bold tracking-wide uppercase',
        tone === 'light' ? 'text-sidebar-accent-foreground' : 'text-heading',
        className,
      )}
    >
      {/* Khoảng trắng hai bên vạch để trình đọc màn hình đọc "Furniture CRM" */}
      Furniture{' '}
      <span
        aria-hidden
        className={cn('font-medium', tone === 'light' ? 'opacity-40' : 'opacity-30')}
      >
        |
      </span>{' '}
      <span className={tone === 'light' ? 'text-sidebar-primary' : 'text-primary'}>CRM</span>
    </span>
  )
}
