import { cn } from '@/lib/utils'

// "Nguyễn Thị Lan" → "NL": chữ đầu của họ và tên
function initialsOf(fullName: string) {
  const words = fullName.trim().split(/\s+/)
  const first = words[0]?.[0] ?? ''
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? '') : ''
  return (first + last).toUpperCase()
}

type Props = {
  name: string
  // Kích thước, viền do nơi dùng quyết định; mặc định cỡ dòng bảng
  className?: string
}

// Avatar chữ viết tắt; chỉ để nhìn, tên đầy đủ luôn hiện bên cạnh
export default function InitialsAvatar({ name, className }: Props) {
  return (
    <span
      aria-hidden
      className={cn(
        'bg-avatar text-avatar-foreground font-display flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  )
}
