import { ImageUp, Trash2 } from 'lucide-react'
import { useRef, useState, type DragEvent } from 'react'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getProblemDetail } from '@/lib/apiClient'
import { cn } from '@/lib/utils'
import { useRemoveProductImage, useUploadProductImage } from '../hooks'
import { PRODUCT_IMAGE_INPUT_ID } from '../completeness'
import { checkImageFile, IMAGE_ACCEPT, MAX_IMAGE_MB } from '../schemas'
import type { Product } from '../types'
import ProductImage from './ProductImage'

type Props = {
  product: Product
  canEdit: boolean
}

// Ảnh chính của sản phẩm; người được sửa thì chọn file hoặc kéo thả ảnh vào khung
export default function ProductImageCard({ product, canEdit }: Props) {
  const upload = useUploadProductImage(product.id)
  const remove = useRemoveProductImage(product.id)
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [confirmingRemove, setConfirmingRemove] = useState(false)
  const busy = upload.isPending || remove.isPending

  // Backend nêu rõ lý do (quá dung lượng, sai định dạng) nên hiện nguyên thông báo
  const onError = (fallback: string) => (err: unknown) =>
    setError(getProblemDetail(err)?.detail ?? fallback)

  const pick = (file: File | undefined) => {
    if (!file || busy) return
    const problem = checkImageFile(file)
    setError(problem)
    if (!problem) upload.mutate(file, { onError: onError('Không tải được ảnh lên.') })
  }

  const dropProps = canEdit
    ? {
        onDragOver: (event: DragEvent) => {
          event.preventDefault()
          setDragging(true)
        },
        onDragLeave: () => setDragging(false),
        onDrop: (event: DragEvent) => {
          event.preventDefault()
          setDragging(false)
          pick(event.dataTransfer.files[0])
        },
      }
    : {}

  return (
    <Card>
      <CardContent className="flex flex-col gap-3">
        <div
          {...dropProps}
          className={cn(
            'relative aspect-square overflow-hidden rounded-md border',
            dragging && 'ring-primary ring-2 ring-offset-2',
          )}
        >
          <ProductImage url={product.imageUrl} alt={product.name} className="size-full" />
          {upload.isPending && (
            <div
              role="status"
              className="bg-background/70 absolute inset-0 flex items-center justify-center text-sm"
            >
              Đang tải ảnh lên...
            </div>
          )}
        </div>

        {canEdit && (
          <>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
              >
                <ImageUp />
                {product.imageUrl ? 'Đổi ảnh' : 'Tải ảnh lên'}
              </Button>
              {product.imageUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => {
                    setError(null)
                    setConfirmingRemove(true)
                  }}
                >
                  <Trash2 />
                  Gỡ ảnh
                </Button>
              )}
              <input
                ref={inputRef}
                id={PRODUCT_IMAGE_INPUT_ID}
                type="file"
                accept={IMAGE_ACCEPT}
                aria-label="Chọn file ảnh"
                className="sr-only"
                tabIndex={-1}
                onChange={(event) => {
                  pick(event.target.files?.[0])
                  // Chọn lại đúng file vừa chọn vẫn kích hoạt onChange
                  event.target.value = ''
                }}
              />
            </div>
            <p className="text-muted-foreground text-xs">
              JPG, PNG hoặc WebP, tối đa {MAX_IMAGE_MB} MB. Kéo thả ảnh vào khung cũng được.
            </p>
          </>
        )}
        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </CardContent>

      <ConfirmDialog
        open={confirmingRemove}
        onOpenChange={setConfirmingRemove}
        title="Gỡ ảnh sản phẩm?"
        description="Sản phẩm sẽ không còn ảnh trong danh mục. Có thể tải ảnh mới bất cứ lúc nào."
        confirmLabel="Gỡ ảnh"
        pending={remove.isPending}
        onConfirm={() =>
          remove.mutate(undefined, {
            onError: onError('Không gỡ được ảnh.'),
            onSettled: () => setConfirmingRemove(false),
          })
        }
      />
    </Card>
  )
}
