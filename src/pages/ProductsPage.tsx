import { LayoutGrid, List, Plus, Tags } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import PaginationBar from '@/components/common/PaginationBar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth'
import {
  canEditProducts,
  PRODUCT_CATEGORIES,
  ProductFilters,
  ProductFormDialog,
  ProductGrid,
  ProductTable,
  useProducts,
} from '@/features/products'
import { useSearchInput, useUrlFilters } from '@/hooks/useUrlFilters'
import { cn } from '@/lib/utils'

const PAGE_SIZE = 20

// Mọi vai trò xem được danh mục; chỉ ADMIN, MANAGER thêm sản phẩm
export default function ProductsPage() {
  const navigate = useNavigate()
  const { data: currentUser } = useCurrentUser()
  const canEdit = canEditProducts(currentUser?.role)

  const filters = useUrlFilters()
  const q = filters.get('q')
  const category = PRODUCT_CATEGORIES.find((c) => c === filters.get('category'))
  const search = useSearchInput(q, (value) => filters.update({ q: value || undefined }))
  // Dạng lưới nằm trên URL để gửi link hay tải lại vẫn giữ; mặc định là bảng
  const grid = filters.get('view') === 'grid'
  const [creating, setCreating] = useState(false)

  const { data, isPending, isError, isPlaceholderData, refetch } = useProducts({
    q: q || undefined,
    category,
    page: filters.page,
    size: PAGE_SIZE,
  })

  const clearFilters = () => {
    search.reset()
    filters.update({ q: undefined, category: undefined })
  }
  const setView = (view: 'grid' | undefined) => filters.update({ view, page: filters.get('page') })
  const hasFilters = !!(q || category)

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Sản phẩm"
        description="Danh mục hàng bán lẻ và biến thể theo màu, kích thước"
        actions={
          <>
            <div className="flex rounded-md border p-0.5" role="group" aria-label="Kiểu hiển thị">
              <Button
                variant={grid ? 'ghost' : 'secondary'}
                size="icon"
                className="size-8"
                aria-label="Dạng bảng"
                aria-pressed={!grid}
                onClick={() => setView(undefined)}
              >
                <List />
              </Button>
              <Button
                variant={grid ? 'secondary' : 'ghost'}
                size="icon"
                className="size-8"
                aria-label="Dạng lưới"
                aria-pressed={grid}
                onClick={() => setView('grid')}
              >
                <LayoutGrid />
              </Button>
            </div>
            <Button variant="outline" asChild>
              <Link to="/product-attributes">
                <Tags />
                Thuộc tính
              </Link>
            </Button>
            {canEdit && (
              <Button onClick={() => setCreating(true)}>
                <Plus />
                Thêm sản phẩm
              </Button>
            )}
          </>
        }
      />

      <Card>
        <CardContent className="flex flex-col gap-4">
          <ProductFilters
            keyword={search.keyword}
            category={category}
            onKeywordChange={search.change}
            onCategoryChange={(value) => filters.update({ category: value })}
          />

          {isPending ? (
            <LoadingState label="Đang tải danh mục sản phẩm..." />
          ) : isError ? (
            <ErrorState
              message="Không tải được danh mục sản phẩm."
              onRetry={() => void refetch()}
            />
          ) : data.content.length === 0 ? (
            hasFilters ? (
              <EmptyState
                title="Không có sản phẩm phù hợp"
                description="Thử đổi từ khóa hoặc loại sản phẩm."
                action={
                  <Button variant="outline" size="sm" onClick={clearFilters}>
                    Xóa bộ lọc
                  </Button>
                }
              />
            ) : (
              <EmptyState
                title="Chưa có sản phẩm nào"
                description={canEdit ? 'Thêm sản phẩm đầu tiên vào danh mục.' : undefined}
              />
            )
          ) : (
            <>
              <div className={cn('transition-opacity', isPlaceholderData && 'opacity-60')}>
                {grid ? (
                  <ProductGrid products={data.content} />
                ) : (
                  <ProductTable products={data.content} />
                )}
              </div>
              <PaginationBar
                page={data.number}
                totalPages={data.totalPages}
                totalElements={data.totalElements}
                onPageChange={filters.setPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      <ProductFormDialog
        open={creating}
        onOpenChange={setCreating}
        onSaved={(product) => navigate(`/products/${product.id}`)}
      />
    </div>
  )
}
