import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4 text-center">
      <p className="text-muted-foreground text-6xl font-bold">404</p>
      <h1 className="text-xl font-semibold">Không tìm thấy trang</h1>
      <p className="text-muted-foreground max-w-sm text-sm">
        Đường dẫn không tồn tại hoặc đã bị đổi.
      </p>
      <Button asChild>
        <Link to="/">Về trang tổng quan</Link>
      </Button>
    </div>
  )
}
