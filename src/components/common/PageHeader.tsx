import type { ReactNode } from 'react'

type Props = {
  title: ReactNode
  description?: ReactNode
  // Nút thao tác bên phải (Thêm, Sửa, Xóa...)
  actions?: ReactNode
  // Dòng nhỏ phía trên tiêu đề, thường là link quay lại
  breadcrumb?: ReactNode
}

// Phần đầu dùng chung cho mọi trang trong app; tiêu đề dùng font chữ đứng như logo
export default function PageHeader({ title, description, actions, breadcrumb }: Props) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {breadcrumb && <div className="text-muted-foreground mb-1.5 text-sm">{breadcrumb}</div>}
        <h1 className="font-display text-heading flex flex-wrap items-center gap-x-3 gap-y-1 text-3xl leading-tight font-bold tracking-tight">
          {title}
        </h1>
        {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
