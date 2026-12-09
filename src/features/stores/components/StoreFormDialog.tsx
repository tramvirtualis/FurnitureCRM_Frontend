import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import FormField from '@/components/common/FormField'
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
import { applyServerErrors } from '@/lib/formErrors'
import { useCreateStore, useUpdateStore } from '../hooks'
import { storeFormSchema, toStoreForm, toStoreRequest, type StoreFormValues } from '../schemas'
import type { Store } from '../types'

const FIELDS = ['code', 'name', 'address', 'phone', 'openingHours'] as const
const ERRORS = {
  STORE_CODE_EXISTS: { field: 'code', message: 'Đã có chi nhánh dùng mã này.' },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Có chi nhánh là sửa, không có là thêm mới
  store?: Store
}

export default function StoreFormDialog({ open, onOpenChange, store }: Props) {
  const createMutation = useCreateStore()
  const updateMutation = useUpdateStore(store?.id ?? 0)
  const mutation = store ? updateMutation : createMutation

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<StoreFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(storeFormSchema),
    defaultValues: toStoreForm(store),
  })

  useEffect(() => {
    if (open) reset(toStoreForm(store))
  }, [open, store, reset])

  const onSubmit = (values: StoreFormValues) =>
    mutation.mutate(toStoreRequest(values), {
      onSuccess: () => onOpenChange(false),
      onError: (error) => applyServerErrors(error, setError, FIELDS, ERRORS),
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{store ? 'Sửa chi nhánh' : 'Thêm chi nhánh'}</DialogTitle>
          <DialogDescription>
            Kho, nhóm, đơn hàng và dự án được gắn với một chi nhánh.
          </DialogDescription>
        </DialogHeader>

        <form
          id="store-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-[8rem_1fr]">
            <FormField id="store-code" label="Mã" required error={errors.code?.message}>
              <Input
                id="store-code"
                className="uppercase"
                placeholder="HCM-Q7"
                aria-invalid={!!errors.code}
                {...register('code')}
              />
            </FormField>
            <FormField id="store-name" label="Tên chi nhánh" required error={errors.name?.message}>
              <Input
                id="store-name"
                placeholder="Showroom Quận 7"
                aria-invalid={!!errors.name}
                {...register('name')}
              />
            </FormField>
          </div>
          <FormField id="store-address" label="Địa chỉ" error={errors.address?.message}>
            <Textarea
              id="store-address"
              rows={2}
              aria-invalid={!!errors.address}
              {...register('address')}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="store-phone" label="Số điện thoại" error={errors.phone?.message}>
              <Input
                id="store-phone"
                type="tel"
                inputMode="tel"
                placeholder="028 3456 7890"
                aria-invalid={!!errors.phone}
                {...register('phone')}
              />
            </FormField>
            <FormField id="store-hours" label="Giờ mở cửa" error={errors.openingHours?.message}>
              <Input
                id="store-hours"
                placeholder="8:30 - 21:00"
                aria-invalid={!!errors.openingHours}
                {...register('openingHours')}
              />
            </FormField>
          </div>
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
          <Button type="submit" form="store-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : store ? 'Lưu thay đổi' : 'Thêm chi nhánh'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
