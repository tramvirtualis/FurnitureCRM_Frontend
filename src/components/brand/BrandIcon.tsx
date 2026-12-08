import { cn } from '@/lib/utils'

// Biểu tượng hai lớp núi, cùng hình với favicon; dùng khi không đủ chỗ cho tên đầy đủ
export default function BrandIcon({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={cn('size-8 shrink-0', className)}>
      <rect width="32" height="32" rx="7" fill="var(--logo)" />
      <path
        d="M3 24 L9 14 L12 18 L17 9 L22 16 L25 13 L29 20 L29 27 L3 27 Z"
        fill="var(--logo-accent)"
      />
      <path
        d="M3 27 L7 21 L11 24 L16 17 L21 23 L25 20 L29 25 L29 27 Z"
        fill="var(--logo-accent-2)"
      />
    </svg>
  )
}
