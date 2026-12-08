import { ImageOff } from 'lucide-react'
import { useState } from 'react'
import { assetUrl } from '@/lib/apiClient'
import { cn } from '@/lib/utils'

type Props = {
  url: string | null
  alt: string
  // Kích thước, bo góc do nơi dùng quyết định
  className?: string
}

// Ảnh sản phẩm; chưa có ảnh hoặc tải lỗi thì hiện khung xám thay vì ảnh vỡ
export default function ProductImage({ url, alt, className }: Props) {
  // Nhớ đường dẫn bị lỗi: đổi sang ảnh mới thì thử tải lại
  const [failedUrl, setFailedUrl] = useState<string | null>(null)

  if (!url || failedUrl === url) {
    return (
      <div
        aria-hidden
        className={cn('bg-muted text-muted-foreground flex items-center justify-center', className)}
      >
        <ImageOff className="size-1/3 max-h-10 max-w-10" />
      </div>
    )
  }
  return (
    <img
      src={assetUrl(url)}
      alt={alt}
      loading="lazy"
      onError={() => setFailedUrl(url)}
      className={cn('bg-muted object-cover', className)}
    />
  )
}
