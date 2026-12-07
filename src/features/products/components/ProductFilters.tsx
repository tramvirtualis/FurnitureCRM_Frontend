import { Search } from 'lucide-react'
import OptionSelect from '@/components/common/OptionSelect'
import { Input } from '@/components/ui/input'
import { CATEGORY_LABELS } from '../labels'
import { PRODUCT_CATEGORIES, type ProductCategory } from '../types'

const CATEGORY_OPTIONS = PRODUCT_CATEGORIES.map((value) => ({
  value,
  label: CATEGORY_LABELS[value],
}))

type Props = {
  keyword: string
  category: ProductCategory | undefined
  onKeywordChange: (keyword: string) => void
  onCategoryChange: (category: ProductCategory | undefined) => void
}

export default function ProductFilters({
  keyword,
  category,
  onKeywordChange,
  onCategoryChange,
}: Props) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Search className="text-muted-foreground absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
        <Input
          type="search"
          aria-label="Tìm sản phẩm"
          placeholder="Tìm theo tên sản phẩm hoặc SKU"
          className="pl-8"
          value={keyword}
          onChange={(event) => onKeywordChange(event.target.value)}
        />
      </div>
      <OptionSelect
        aria-label="Lọc theo loại"
        className="sm:w-48"
        value={category ?? ''}
        onChange={(value) =>
          onCategoryChange(PRODUCT_CATEGORIES.find((option) => option === value))
        }
        options={CATEGORY_OPTIONS}
        emptyLabel="Mọi loại"
      />
    </div>
  )
}
