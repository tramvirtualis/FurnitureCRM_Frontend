import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import PagedList from '@/components/common/PagedList'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  CUSTOMER_SOURCES,
  CUSTOMER_STATUSES,
  CustomerFilters,
  CustomerFormDialog,
  CustomerStatusOverview,
  CustomerTable,
  useCustomers,
  useCustomerStatusCounts,
} from '@/features/customers'
import { useSearchInput, useUrlFilters } from '@/hooks/useUrlFilters'

const PAGE_SIZE = 20

const parseOption = <T extends string>(value: string, options: readonly T[]) =>
  options.find((option) => option === value)

export default function CustomersPage() {
  const navigate = useNavigate()
  const filters = useUrlFilters()
  const q = filters.get('q')
  const source = parseOption(filters.get('source'), CUSTOMER_SOURCES)
  const status = parseOption(filters.get('status'), CUSTOMER_STATUSES)
  const search = useSearchInput(q, (value) => filters.update({ q: value || undefined }))
  const [creating, setCreating] = useState(false)

  const query = useCustomers({
    q: q || undefined,
    source,
    status,
    page: filters.page,
    size: PAGE_SIZE,
  })
  const overview = useCustomerStatusCounts({ q: q || undefined, source })

  const clearFilters = () => {
    search.reset()
    filters.clear()
  }
  const hasFilters = !!(q || source || status)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Khách hàng"
        description="Khách bán lẻ và khách làm nội thất trọn gói"
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus />
            Thêm khách hàng
          </Button>
        }
      />

      {/* Số đếm lỗi thì bỏ qua phần tổng quan, danh sách vẫn dùng được */}
      {!overview.isPending && !overview.isError && (
        <Card>
          <CardContent>
            <CustomerStatusOverview
              counts={overview.counts}
              selected={status}
              onSelect={(next) => filters.update({ status: next })}
            />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="flex flex-col gap-4">
          <CustomerFilters
            keyword={search.keyword}
            source={source}
            onKeywordChange={search.change}
            onSourceChange={(value) => filters.update({ source: value })}
          />

          <PagedList
            query={query}
            loadingLabel="Đang tải danh sách khách hàng..."
            errorMessage="Không tải được danh sách khách hàng."
            onPageChange={filters.setPage}
            empty={
              hasFilters ? (
                <EmptyState
                  title="Không có khách hàng phù hợp"
                  description="Thử đổi từ khóa hoặc bộ lọc."
                  action={
                    <Button variant="outline" size="sm" onClick={clearFilters}>
                      Xóa bộ lọc
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  title="Chưa có khách hàng nào"
                  description="Thêm khách đầu tiên để bắt đầu chăm sóc."
                />
              )
            }
          >
            {(customers) => <CustomerTable customers={customers} />}
          </PagedList>
        </CardContent>
      </Card>

      <CustomerFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(customer) => navigate(`/customers/${customer.id}`)}
      />
    </div>
  )
}
