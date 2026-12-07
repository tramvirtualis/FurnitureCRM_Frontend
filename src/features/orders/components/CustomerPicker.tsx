import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useCustomers } from '@/features/customers'
import { useSearchInput } from '@/hooks/useUrlFilters'

type Props = {
  id: string
  // Id khách dạng chuỗi; '' là chưa chọn
  value: string
  label: string
  onChange: (customer: { id: string; label: string }) => void
  invalid?: boolean
}

// Tìm khách theo tên, email, số điện thoại. Backend chỉ trả khách trong phạm vi người dùng được xem
export default function CustomerPicker({ id, value, label, onChange, invalid }: Props) {
  const [q, setQ] = useState('')
  const search = useSearchInput('', setQ)
  const { data } = useCustomers({ q: q || undefined, page: 0, size: 6 })

  if (value) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-md border px-3 py-1.5 text-sm">
        <span className="font-medium">{label}</span>
        <Button
          type="button"
          variant="link"
          size="sm"
          onClick={() => onChange({ id: '', label: '' })}
        >
          Đổi khách
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        id={id}
        type="search"
        placeholder="Tìm theo tên, email, số điện thoại"
        aria-invalid={invalid}
        value={search.keyword}
        onChange={(event) => search.change(event.target.value)}
      />
      <ul
        aria-label="Kết quả tìm khách hàng"
        className="max-h-40 overflow-y-auto rounded-md border"
      >
        {data?.content.length === 0 && (
          <li className="text-muted-foreground px-3 py-2 text-sm">Không có khách hàng phù hợp</li>
        )}
        {data?.content.map((customer) => (
          <li key={customer.id}>
            <button
              type="button"
              className="hover:bg-muted flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm"
              onClick={() => onChange({ id: String(customer.id), label: customer.fullName })}
            >
              {customer.fullName}
              <span className="text-muted-foreground text-xs tabular-nums">{customer.phone}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
