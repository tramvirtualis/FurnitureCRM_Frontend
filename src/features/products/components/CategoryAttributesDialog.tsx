import { ArrowDown, ArrowUp, Plus, X } from 'lucide-react'
import { useState } from 'react'
import OptionSelect from '@/components/common/OptionSelect'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { getProblemDetail } from '@/lib/apiClient'
import { useReplaceCategoryAttributes } from '../hooks'
import { CATEGORY_LABELS } from '../labels'
import type { CategoryAttributes, ProductAttribute } from '../types'

// Backend giới hạn 5 thuộc tính mỗi bộ
const MAX_ATTRIBUTES = 5

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  set: CategoryAttributes
  attributes: ProductAttribute[]
}

// Thứ tự trong bộ là thứ tự ghép tên biến thể; đổi thứ tự thì tên các biến thể đang bán được ghép lại
export default function CategoryAttributesDialog({ open, onOpenChange, ...rest }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {/* Nội dung bị gỡ khi đóng hộp thoại nên mỗi lần mở lại đều bắt đầu từ bộ đang lưu */}
        <CategoryAttributesForm onClose={() => onOpenChange(false)} {...rest} />
      </DialogContent>
    </Dialog>
  )
}

type Item = { attributeId: number; required: boolean }

function CategoryAttributesForm({
  set,
  attributes,
  onClose,
}: Omit<Props, 'open' | 'onOpenChange'> & { onClose: () => void }) {
  const mutation = useReplaceCategoryAttributes(set.category)
  const [items, setItems] = useState<Item[]>(() =>
    set.attributes.map(({ attributeId, required }) => ({ attributeId, required })),
  )
  const [adding, setAdding] = useState('')

  const nameOf = (id: number) => attributes.find((attribute) => attribute.id === id)?.name ?? ''
  const available = attributes
    .filter((attribute) => !items.some((item) => item.attributeId === attribute.id))
    .map((attribute) => ({ value: String(attribute.id), label: attribute.name }))

  const move = (index: number, offset: number) =>
    setItems((current) => {
      const next = [...current]
      const [item] = next.splice(index, 1)
      next.splice(index + offset, 0, item!)
      return next
    })
  const update = (index: number, required: boolean) =>
    setItems((current) => current.map((item, i) => (i === index ? { ...item, required } : item)))
  const add = () => {
    if (!adding) return
    setItems((current) => [...current, { attributeId: Number(adding), required: true }])
    setAdding('')
  }

  const submit = () => mutation.mutate({ attributes: items }, { onSuccess: onClose })
  const error = mutation.isError
    ? (getProblemDetail(mutation.error)?.detail ?? 'Không lưu được bộ thuộc tính.')
    : null

  return (
    <>
      <DialogHeader>
        <DialogTitle>Bộ thuộc tính: {CATEGORY_LABELS[set.category]}</DialogTitle>
        <DialogDescription>
          Thứ tự là thứ tự ghép tên biến thể. Bộ rỗng thì biến thể gõ tên tự do.
        </DialogDescription>
      </DialogHeader>

      <div className="flex flex-col gap-2">
        {items.length === 0 && (
          <p className="text-muted-foreground text-sm">Chưa có thuộc tính nào.</p>
        )}
        <ol className="flex flex-col gap-2">
          {items.map((item, index) => {
            const name = nameOf(item.attributeId)
            return (
              <li
                key={item.attributeId}
                className="flex items-center gap-2 rounded-md border px-3 py-2"
              >
                <span className="text-muted-foreground w-4 text-sm tabular-nums">{index + 1}</span>
                <span className="flex-1 text-sm font-medium">{name}</span>
                <label className="flex items-center gap-1.5 text-sm">
                  <input
                    type="checkbox"
                    className="size-4"
                    checked={item.required}
                    onChange={(event) => update(index, event.target.checked)}
                  />
                  Bắt buộc
                </label>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Đưa ${name} lên`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Đưa ${name} xuống`}
                  disabled={index === items.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Bỏ ${name}`}
                  onClick={() => setItems((current) => current.filter((_, i) => i !== index))}
                >
                  <X />
                </Button>
              </li>
            )
          })}
        </ol>

        {items.length < MAX_ATTRIBUTES && available.length > 0 && (
          <div className="flex gap-2">
            <OptionSelect
              aria-label="Thuộc tính thêm vào bộ"
              value={adding}
              onChange={setAdding}
              options={available}
              emptyLabel="Chọn thuộc tính"
            />
            <Button type="button" variant="outline" onClick={add} disabled={!adding}>
              <Plus />
              Thêm
            </Button>
          </div>
        )}

        {error && (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
          Hủy
        </Button>
        <Button onClick={submit} disabled={mutation.isPending}>
          {mutation.isPending ? 'Đang lưu...' : 'Lưu bộ thuộc tính'}
        </Button>
      </DialogFooter>
    </>
  )
}
