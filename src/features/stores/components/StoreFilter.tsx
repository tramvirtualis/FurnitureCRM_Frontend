import OptionSelect from '@/components/common/OptionSelect'
import { useStoreOptions } from '../hooks'

type Props = {
  // '' là mọi chi nhánh
  value: string
  onChange: (value: string) => void
  className?: string
}

// Bộ lọc chi nhánh trên danh sách và trang tổng quan; có cả chi nhánh đã ngừng để xem lại dữ liệu cũ.
// Công ty chỉ có một chi nhánh thì không cần lọc
export default function StoreFilter({ value, onChange, className }: Props) {
  const { data: options = [] } = useStoreOptions({ includeInactive: true })
  if (options.length < 2 && !value) return null
  return (
    <OptionSelect
      aria-label="Lọc theo chi nhánh"
      value={value}
      onChange={onChange}
      options={options}
      emptyLabel="Mọi chi nhánh"
      className={className ?? 'sm:w-52'}
    />
  )
}
