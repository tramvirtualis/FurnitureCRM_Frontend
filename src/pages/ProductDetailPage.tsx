import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCurrentUser } from '@/features/auth'
import {
  canEditProducts,
  CATEGORY_LABELS,
  ProductImageCard,
  ProductInfoDialog,
  useDeleteProduct,
  useDeleteVariant,
  useProduct,
  VariantFormDialog,
  VariantTable,
  type Product,
  type ProductVariant,
} from '@/features/products'
import { getProblemDetail } from '@/lib/apiClient'
import { formatDateTime } from '@/lib/format'

// Kích thước ghi theo thứ tự Rộng × Sâu × Cao; thiếu chiều nào thì để dấu ?
function specsOf(product: Product) {
  const { widthCm, depthCm, heightCm, material, warrantyMonths } = product
  const hasSize = widthCm !== null || depthCm !== null || heightCm !== null
  return [
    {
      label: 'Kích thước (R × S × C)',
      value: hasSize ? `${[widthCm, depthCm, heightCm].map((v) => v ?? '?').join(' × ')} cm` : null,
    },
    { label: 'Chất liệu chính', value: material },
    {
      label: 'Bảo hành',
      value:
        warrantyMonths === null
          ? null
          : warrantyMonths === 0
            ? 'Không bảo hành'
            : `${warrantyMonths} tháng`,
    },
  ]
}

const backLink = (
  <Link to="/products" className="inline-flex items-center gap-1 hover:underline">
    <ArrowLeft className="size-3.5" />
    Sản phẩm
  </Link>
)

export default function ProductDetailPage() {
  const navigate = useNavigate()
  const productId = Number(useParams().id)
  const validId = Number.isInteger(productId) && productId > 0

  const { data: product, isPending, isError, error, refetch } = useProduct(productId, validId)
  const { data: currentUser } = useCurrentUser()
  const canEdit = canEditProducts(currentUser?.role)
  const deleteProduct = useDeleteProduct()
  const deleteVariant = useDeleteVariant(productId)

  const [editing, setEditing] = useState(false)
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  // undefined: đóng; null: thêm mới; có biến thể: sửa
  const [formVariant, setFormVariant] = useState<ProductVariant | null | undefined>(undefined)
  const [deletingVariant, setDeletingVariant] = useState<ProductVariant | null>(null)

  if (!validId || getProblemDetail(error)?.status === 404) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader breadcrumb={backLink} title="Không tìm thấy sản phẩm" />
        <EmptyState
          title="Sản phẩm không tồn tại hoặc đã bị xóa."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link to="/products">Về danh mục sản phẩm</Link>
            </Button>
          }
        />
      </div>
    )
  }
  if (isPending) return <LoadingState label="Đang tải thông tin sản phẩm..." />
  if (isError) {
    return (
      <ErrorState message="Không tải được thông tin sản phẩm." onRetry={() => void refetch()} />
    )
  }

  const confirmDeleteProduct = () =>
    deleteProduct.mutate(product.id, {
      onSuccess: () => navigate('/products', { replace: true }),
      onSettled: () => setConfirmingDelete(false),
    })
  const confirmDeleteVariant = () => {
    if (!deletingVariant) return
    deleteVariant.mutate(deletingVariant.id, { onSettled: () => setDeletingVariant(null) })
  }

  const errorMessage = deleteProduct.isError
    ? (getProblemDetail(deleteProduct.error)?.detail ?? 'Không xóa được sản phẩm.')
    : deleteVariant.isError
      ? getProblemDetail(deleteVariant.error)?.code === 'PRODUCT_LAST_VARIANT'
        ? 'Sản phẩm phải còn ít nhất một biến thể. Muốn ngừng bán cả sản phẩm thì xóa sản phẩm.'
        : 'Không xóa được biến thể.'
      : null

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumb={backLink}
        title={
          <>
            {product.name}
            <Badge variant="secondary">{CATEGORY_LABELS[product.category]}</Badge>
          </>
        }
        description={`Cập nhật lần cuối ${formatDateTime(product.updatedAt)}`}
        actions={
          canEdit && (
            <>
              <Button variant="outline" onClick={() => setEditing(true)}>
                <Pencil />
                Sửa
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  deleteProduct.reset()
                  setConfirmingDelete(true)
                }}
              >
                <Trash2 />
                Xóa
              </Button>
            </>
          )
        }
      />

      {errorMessage && (
        <p role="alert" className="text-destructive text-sm">
          {errorMessage}
        </p>
      )}

      <div className="grid items-start gap-6 md:grid-cols-[minmax(0,280px)_1fr]">
        <ProductImageCard product={product} canEdit={canEdit} />
        <Card>
          <CardHeader>
            <CardTitle>Thông tin</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {product.description ? (
              <p className="text-sm whitespace-pre-line">{product.description}</p>
            ) : (
              <p className="text-muted-foreground text-sm">Chưa có mô tả</p>
            )}
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
              {specsOf(product).map(({ label, value }) => (
                <div key={label} className="contents">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd>{value ?? <span className="text-muted-foreground">Chưa nhập</span>}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2">
          <CardTitle>Biến thể ({product.variants.length})</CardTitle>
          {canEdit && (
            <Button size="sm" variant="outline" onClick={() => setFormVariant(null)}>
              <Plus />
              Thêm biến thể
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <VariantTable
            variants={product.variants}
            canEdit={canEdit}
            onEdit={setFormVariant}
            onDelete={(variant) => {
              deleteVariant.reset()
              setDeletingVariant(variant)
            }}
          />
        </CardContent>
      </Card>

      <ProductInfoDialog open={editing} onOpenChange={setEditing} product={product} />
      <VariantFormDialog
        open={formVariant !== undefined}
        onOpenChange={(open) => !open && setFormVariant(undefined)}
        productId={product.id}
        category={product.category}
        variant={formVariant ?? undefined}
      />
      <ConfirmDialog
        open={confirmingDelete}
        onOpenChange={setConfirmingDelete}
        title={`Xóa sản phẩm ${product.name}?`}
        description="Sản phẩm và mọi biến thể sẽ không còn hiện trong danh mục. SKU của các biến thể có thể dùng lại."
        confirmLabel="Xóa sản phẩm"
        onConfirm={confirmDeleteProduct}
        pending={deleteProduct.isPending}
      />
      <ConfirmDialog
        open={!!deletingVariant}
        onOpenChange={(open) => !open && setDeletingVariant(null)}
        title={`Xóa biến thể ${deletingVariant?.sku ?? ''}?`}
        description="Biến thể sẽ không còn bán được. SKU này có thể dùng lại cho biến thể khác."
        confirmLabel="Xóa biến thể"
        onConfirm={confirmDeleteVariant}
        pending={deleteVariant.isPending}
      />
    </div>
  )
}
