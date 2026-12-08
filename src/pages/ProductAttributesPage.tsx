import { ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import EmptyState from '@/components/common/EmptyState'
import ErrorState from '@/components/common/ErrorState'
import LoadingState from '@/components/common/LoadingState'
import PageHeader from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useCurrentUser } from '@/features/auth'
import {
  AttributeFormDialog,
  AttributeValueDialog,
  canEditProducts,
  CATEGORY_LABELS,
  CategoryAttributesDialog,
  useCategoryAttributeSets,
  useDeleteAttribute,
  useDeleteAttributeValue,
  useProductAttributes,
  type AttributeValue,
  type CategoryAttributes,
  type ProductAttribute,
} from '@/features/products'
import { getProblemDetail } from '@/lib/apiClient'

const backLink = (
  <Link to="/products" className="inline-flex items-center gap-1 hover:underline">
    <ArrowLeft className="size-3.5" />
    Sản phẩm
  </Link>
)

// Danh mục thuộc tính dùng chung và bộ thuộc tính của từng loại sản phẩm
export default function ProductAttributesPage() {
  const attributesQuery = useProductAttributes()
  const setsQuery = useCategoryAttributeSets()
  const { data: currentUser } = useCurrentUser()
  const canEdit = canEditProducts(currentUser?.role)
  const deleteAttribute = useDeleteAttribute()

  // undefined: đóng; null: thêm mới; có thuộc tính: đổi tên
  const [formAttribute, setFormAttribute] = useState<ProductAttribute | null | undefined>(undefined)
  const [deletingAttribute, setDeletingAttribute] = useState<ProductAttribute | null>(null)
  const [editingSet, setEditingSet] = useState<CategoryAttributes | null>(null)

  if (attributesQuery.isPending || setsQuery.isPending) {
    return <LoadingState label="Đang tải thuộc tính..." />
  }
  if (attributesQuery.isError || setsQuery.isError) {
    return (
      <ErrorState
        message="Không tải được thuộc tính sản phẩm."
        onRetry={() => {
          void attributesQuery.refetch()
          void setsQuery.refetch()
        }}
      />
    )
  }

  const attributes = attributesQuery.data
  const confirmDeleteAttribute = () => {
    if (!deletingAttribute) return
    deleteAttribute.mutate(deletingAttribute.id, { onSettled: () => setDeletingAttribute(null) })
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        breadcrumb={backLink}
        title="Thuộc tính sản phẩm"
        description="Mỗi loại sản phẩm có một bộ thuộc tính; tên biến thể ghép từ các giá trị đã chọn"
        actions={
          canEdit && (
            <Button onClick={() => setFormAttribute(null)}>
              <Plus />
              Thêm thuộc tính
            </Button>
          )
        }
      />

      {deleteAttribute.isError && (
        <p role="alert" className="text-destructive text-sm">
          {getProblemDetail(deleteAttribute.error)?.detail ?? 'Không xóa được thuộc tính.'}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Bộ thuộc tính theo loại</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-40">Loại</TableHead>
                <TableHead>Thuộc tính (theo thứ tự ghép tên)</TableHead>
                {canEdit && <TableHead className="w-16" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {setsQuery.data.map((set) => (
                <TableRow key={set.category}>
                  <TableCell className="font-medium">{CATEGORY_LABELS[set.category]}</TableCell>
                  <TableCell>
                    {set.attributes.length ? (
                      <div className="flex flex-wrap gap-1.5">
                        {set.attributes.map((attribute) => (
                          <Badge
                            key={attribute.attributeId}
                            variant={attribute.required ? 'default' : 'outline'}
                          >
                            {attribute.name}
                            {!attribute.required && ' (không bắt buộc)'}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">
                        Chưa có, biến thể gõ tên tự do
                      </span>
                    )}
                  </TableCell>
                  {canEdit && (
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Sửa bộ thuộc tính ${CATEGORY_LABELS[set.category]}`}
                        onClick={() => setEditingSet(set)}
                      >
                        <Pencil />
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {attributes.length === 0 ? (
        <EmptyState
          title="Chưa có thuộc tính nào"
          description={
            canEdit ? 'Thêm thuộc tính như Màu, Kích thước để dùng cho biến thể.' : undefined
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {attributes.map((attribute) => (
            <AttributeCard
              key={attribute.id}
              attribute={attribute}
              canEdit={canEdit}
              onRename={() => setFormAttribute(attribute)}
              onDelete={() => {
                deleteAttribute.reset()
                setDeletingAttribute(attribute)
              }}
            />
          ))}
        </div>
      )}

      <AttributeFormDialog
        open={formAttribute !== undefined}
        onOpenChange={(open) => !open && setFormAttribute(undefined)}
        attribute={formAttribute ?? undefined}
      />
      {editingSet && (
        <CategoryAttributesDialog
          open
          onOpenChange={(open) => !open && setEditingSet(null)}
          set={editingSet}
          attributes={attributes}
        />
      )}
      <ConfirmDialog
        open={!!deletingAttribute}
        onOpenChange={(open) => !open && setDeletingAttribute(null)}
        title={`Xóa thuộc tính ${deletingAttribute?.name ?? ''}?`}
        description="Thuộc tính và mọi giá trị sẽ bị xóa. Chỉ xóa được khi chưa nằm trong bộ thuộc tính nào và chưa có biến thể dùng."
        confirmLabel="Xóa thuộc tính"
        onConfirm={confirmDeleteAttribute}
        pending={deleteAttribute.isPending}
      />
    </div>
  )
}

type CardProps = {
  attribute: ProductAttribute
  canEdit: boolean
  onRename: () => void
  onDelete: () => void
}

function AttributeCard({ attribute, canEdit, onRename, onDelete }: CardProps) {
  const deleteValue = useDeleteAttributeValue(attribute.id)
  // undefined: đóng; null: thêm mới; có giá trị: sửa
  const [formValue, setFormValue] = useState<AttributeValue | null | undefined>(undefined)
  const [deletingValue, setDeletingValue] = useState<AttributeValue | null>(null)

  const confirmDeleteValue = () => {
    if (!deletingValue) return
    deleteValue.mutate(deletingValue.id, { onSettled: () => setDeletingValue(null) })
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex flex-col gap-1.5">
          <CardTitle>{attribute.name}</CardTitle>
          <p className="text-muted-foreground text-xs">
            {attribute.categories.length
              ? `Dùng cho: ${attribute.categories.map((c) => CATEGORY_LABELS[c]).join(', ')}`
              : 'Chưa nằm trong bộ thuộc tính nào'}
          </p>
        </div>
        {canEdit && (
          <div className="flex shrink-0">
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Đổi tên thuộc tính ${attribute.name}`}
              onClick={onRename}
            >
              <Pencil />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Xóa thuộc tính ${attribute.name}`}
              onClick={onDelete}
            >
              <Trash2 />
            </Button>
          </div>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {attribute.values.length === 0 ? (
          <p className="text-muted-foreground text-sm">Chưa có giá trị</p>
        ) : (
          <ul className="flex flex-wrap gap-1.5" aria-label={`Giá trị của ${attribute.name}`}>
            {attribute.values.map((value) => (
              <li key={value.id}>
                <Badge
                  variant={value.active ? 'secondary' : 'outline'}
                  className={value.active ? undefined : 'text-muted-foreground line-through'}
                  asChild={canEdit}
                >
                  {canEdit ? (
                    <button
                      type="button"
                      aria-label={`Sửa giá trị ${value.value}`}
                      onClick={() => setFormValue(value)}
                    >
                      {value.value}
                    </button>
                  ) : (
                    value.value
                  )}
                </Badge>
              </li>
            ))}
          </ul>
        )}
        {deleteValue.isError && (
          <p role="alert" className="text-destructive text-sm">
            {getProblemDetail(deleteValue.error)?.detail ?? 'Không xóa được giá trị.'}
          </p>
        )}
        {canEdit && (
          <Button
            variant="outline"
            size="sm"
            className="self-start"
            onClick={() => setFormValue(null)}
          >
            <Plus />
            Thêm giá trị
          </Button>
        )}
      </CardContent>

      <AttributeValueDialog
        open={formValue !== undefined}
        onOpenChange={(open) => !open && setFormValue(undefined)}
        attribute={attribute}
        value={formValue ?? undefined}
        onDelete={
          formValue
            ? () => {
                deleteValue.reset()
                setDeletingValue(formValue)
                setFormValue(undefined)
              }
            : undefined
        }
      />
      <ConfirmDialog
        open={!!deletingValue}
        onOpenChange={(open) => !open && setDeletingValue(null)}
        title={`Xóa giá trị ${deletingValue?.value ?? ''}?`}
        description="Chỉ xóa được khi chưa có biến thể nào dùng. Giá trị đã dùng thì bỏ chọn Đang dùng thay vì xóa."
        confirmLabel="Xóa giá trị"
        onConfirm={confirmDeleteValue}
        pending={deleteValue.isPending}
      />
    </Card>
  )
}
