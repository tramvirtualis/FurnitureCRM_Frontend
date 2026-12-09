import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import FormField from '@/components/common/FormField'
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
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { STORE_ERRORS, useStoreOptions, withCurrentStore } from '@/features/stores'
import { applyServerErrors } from '@/lib/formErrors'
import { useCreateWarehouse, useUpdateWarehouse } from '../hooks'
import {
  toWarehouseForm,
  toWarehouseRequest,
  warehouseFormSchema,
  type WarehouseFormValues,
} from '../schemas'
import type { Warehouse } from '../types'

const FIELDS = ['code', 'name', 'address', 'storeId'] as const
const ERRORS = {
  ...STORE_ERRORS,
  WAREHOUSE_CODE_EXISTS: { field: 'code', message: 'Đã có kho dùng mã này.' },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Có kho là sửa, không có là thêm mới
  warehouse?: Warehouse
}

export default function WarehouseFormDialog({ open, onOpenChange, warehouse }: Props) {
  const createMutation = useCreateWarehouse()
  const updateMutation = useUpdateWarehouse(warehouse?.id ?? 0)
  const mutation = warehouse ? updateMutation : createMutation
  const { data: stores = [] } = useStoreOptions({ enabled: open })
  const storeOptions = withCurrentStore(stores, warehouse?.storeId, warehouse?.storeName)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<WarehouseFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(warehouseFormSchema),
    defaultValues: toWarehouseForm(warehouse),
  })

  useEffect(() => {
    if (open) reset(toWarehouseForm(warehouse))
  }, [open, warehouse, reset])

  const onSubmit = (values: WarehouseFormValues) =>
    mutation.mutate(toWarehouseRequest(values), {
      onSuccess: () => onOpenChange(false),
      onError: (error) => applyServerErrors(error, setError, FIELDS, ERRORS),
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{warehouse ? 'Sửa kho' : 'Thêm kho'}</DialogTitle>
          <DialogDescription>Kho tổng hoặc showroom có giữ hàng để bán.</DialogDescription>
        </DialogHeader>

        <form
          id="warehouse-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
            <FormField id="warehouse-code" label="Mã kho" required error={errors.code?.message}>
              <Input
                id="warehouse-code"
                className="uppercase"
                aria-invalid={!!errors.code}
                {...register('code')}
              />
            </FormField>
            <FormField id="warehouse-name" label="Tên kho" required error={errors.name?.message}>
              <Input id="warehouse-name" aria-invalid={!!errors.name} {...register('name')} />
            </FormField>
          </div>
          <FormField id="warehouse-store" label="Chi nhánh" error={errors.storeId?.message}>
            <Controller
              control={control}
              name="storeId"
              render={({ field }) => (
                <OptionSelect
                  id="warehouse-store"
                  value={field.value}
                  onChange={field.onChange}
                  options={storeOptions}
                  emptyLabel="Kho tổng, không thuộc chi nhánh nào"
                />
              )}
            />
          </FormField>
          <FormField id="warehouse-address" label="Địa chỉ" error={errors.address?.message}>
            <Textarea
              id="warehouse-address"
              rows={2}
              aria-invalid={!!errors.address}
              {...register('address')}
            />
          </FormField>
          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
        </form>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Hủy
          </Button>
          <Button type="submit" form="warehouse-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : warehouse ? 'Lưu thay đổi' : 'Thêm kho'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
