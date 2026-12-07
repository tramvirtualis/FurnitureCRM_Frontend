import { useEffect, useState } from 'react'
import OptionSelect from '@/components/common/OptionSelect'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { CATEGORY_LABELS } from '@/features/products'
import { useProduct, useProducts } from '@/features/products/hooks'
import { useSearchInput } from '@/hooks/useUrlFilters'

type Props = {
  id: string
  // Id biến thể dạng chuỗi; '' là chưa chọn
  value: string
  onChange: (variantId: string) => void
  invalid?: boolean
  // Nhãn của biến thể đã chọn sẵn từ trước (ví dụ sửa đơn), hiện thay cho ô tìm
  selectedLabel?: string
}

// Chọn biến thể qua hai bước: tìm sản phẩm theo tên / SKU, rồi chọn biến thể của sản phẩm đó
export default function VariantPicker({ id, value, onChange, invalid, selectedLabel }: Props) {
  const [q, setQ] = useState('')
  const search = useSearchInput('', setQ)
  const [productId, setProductId] = useState<number | null>(null)
  const { data: products } = useProducts({ q: q || undefined, page: 0, size: 6 })
  const { data: product } = useProduct(productId ?? 0, productId !== null)

  // Sản phẩm chỉ có một biến thể thì chọn sẵn
  const onlyVariant = product?.variants.length === 1 ? product.variants[0] : undefined
  useEffect(() => {
    if (onlyVariant && !value) onChange(String(onlyVariant.id))
  }, [onlyVariant, value, onChange])

  if (productId === null && value && selectedLabel) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-sm">
        <span>{selectedLabel}</span>
        <Button type="button" variant="link" size="sm" onClick={() => onChange('')}>
          Đổi sản phẩm
        </Button>
      </div>
    )
  }

  if (productId !== null) {
    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-sm">
          <span className="font-medium">{product?.name ?? 'Đang tải...'}</span>
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => {
              setProductId(null)
              onChange('')
            }}
          >
            Đổi sản phẩm
          </Button>
        </div>
        <OptionSelect
          id={id}
          aria-label="Biến thể"
          value={value}
          onChange={onChange}
          options={(product?.variants ?? []).map((v) => ({
            value: String(v.id),
            label: `${v.sku} · ${v.name}`,
          }))}
          emptyLabel="Chọn biến thể"
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        id={id}
        type="search"
        placeholder="Tìm theo tên sản phẩm hoặc SKU"
        aria-invalid={invalid}
        value={search.keyword}
        onChange={(event) => search.change(event.target.value)}
      />
      <ul aria-label="Kết quả tìm sản phẩm" className="max-h-40 overflow-y-auto rounded-md border">
        {products?.content.length === 0 && (
          <li className="text-muted-foreground px-3 py-2 text-sm">Không có sản phẩm phù hợp</li>
        )}
        {products?.content.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              className="hover:bg-muted flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm"
              onClick={() => setProductId(p.id)}
            >
              {p.name}
              <span className="text-muted-foreground text-xs">{CATEGORY_LABELS[p.category]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
