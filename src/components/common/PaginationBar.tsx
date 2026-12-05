import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  // Trang hiện tại, bắt đầu từ 0 như API
  page: number
  totalPages: number
  totalElements: number
  onPageChange: (page: number) => void
}

// Thanh phân trang dưới bảng, dùng chung cho mọi danh sách
export default function PaginationBar({ page, totalPages, totalElements, onPageChange }: Props) {
  const lastPage = Math.max(totalPages - 1, 0)

  return (
    <nav
      aria-label="Phân trang"
      className="text-muted-foreground flex items-center justify-between gap-2 text-sm"
    >
      <span>
        Trang {Math.min(page, lastPage) + 1} / {Math.max(totalPages, 1)} · {totalElements} kết quả
      </span>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 0}
        >
          <ChevronLeft />
          Trước
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= lastPage}
        >
          Sau
          <ChevronRight />
        </Button>
      </div>
    </nav>
  )
}
