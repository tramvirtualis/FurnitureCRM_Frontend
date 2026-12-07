import type { ReactNode } from 'react'
import { Label } from '@/components/ui/label'

type Props = {
  // Trùng id của ô nhập bên trong để bấm nhãn là vào ô
  id: string
  label: string
  required?: boolean
  error?: string
  // Dòng nhỏ dưới ô nhập (ví dụ giá đã định dạng); có lỗi thì hiện lỗi thay cho dòng này
  hint?: string
  children: ReactNode
}

// Nhãn + ô nhập + lỗi, dùng chung cho mọi form
export default function FormField({ id, label, required, error, hint, children }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>
        {label}
        {required && (
          <span className="text-destructive" aria-hidden>
            *
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p className="text-destructive text-sm">{error}</p>
      ) : (
        hint && <p className="text-muted-foreground text-xs">{hint}</p>
      )}
    </div>
  )
}
