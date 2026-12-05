import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { applyServerErrors } from '@/lib/formErrors'
import { useCreateCustomer, useUpdateCustomer } from '../hooks'
import { SOURCE_LABELS, STATUS_LABELS } from '../labels'
import {
  customerFormSchema,
  emptyCustomerForm,
  toCustomerForm,
  toCustomerRequest,
  type CustomerFormValues,
} from '../schemas'
import { CUSTOMER_SOURCES, CUSTOMER_STATUSES, type Customer } from '../types'

const FIELDS = ['fullName', 'phone', 'email', 'address', 'source', 'status'] as const

const PHONE_ERRORS = {
  CUSTOMER_PHONE_EXISTS: {
    field: 'phone',
    message: 'Số điện thoại này đã có khách hàng khác dùng.',
  },
  INVALID_PHONE: { field: 'phone', message: 'Cần số di động Việt Nam 10 số, ví dụ 0912 345 678.' },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Có khách là sửa, không có là thêm mới
  customer?: Customer
  onSaved?: (customer: Customer) => void
}

export default function CustomerFormDialog({ open, onOpenChange, customer, onSaved }: Props) {
  const isEdit = !!customer
  const createMutation = useCreateCustomer()
  const updateMutation = useUpdateCustomer(customer?.id ?? 0)
  const mutation = isEdit ? updateMutation : createMutation

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: customer ? toCustomerForm(customer) : emptyCustomerForm,
  })

  // Mỗi lần mở lại thì nạp dữ liệu mới nhất, bỏ lỗi cũ
  useEffect(() => {
    if (open) reset(customer ? toCustomerForm(customer) : emptyCustomerForm)
  }, [open, customer, reset])

  const onSubmit = (values: CustomerFormValues) =>
    mutation.mutate(toCustomerRequest(values, customer?.ownerId ?? null), {
      onSuccess: (saved) => {
        onOpenChange(false)
        onSaved?.(saved)
      },
      onError: (error) => applyServerErrors(error, setError, FIELDS, PHONE_ERRORS),
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Sửa khách hàng' : 'Thêm khách hàng'}</DialogTitle>
          <DialogDescription>
            {isEdit ? customer.fullName : 'Khách bạn thêm sẽ do bạn phụ trách nếu bạn là sale.'}
          </DialogDescription>
        </DialogHeader>

        <form
          id="customer-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField id="fullName" label="Họ tên" required error={errors.fullName?.message}>
            <Input id="fullName" aria-invalid={!!errors.fullName} {...register('fullName')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="phone" label="Số điện thoại" required error={errors.phone?.message}>
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                aria-invalid={!!errors.phone}
                {...register('phone')}
              />
            </FormField>
            <FormField id="email" label="Email" error={errors.email?.message}>
              <Input id="email" type="email" aria-invalid={!!errors.email} {...register('email')} />
            </FormField>
          </div>
          <FormField id="address" label="Địa chỉ" error={errors.address?.message}>
            <Textarea
              id="address"
              rows={2}
              aria-invalid={!!errors.address}
              {...register('address')}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="source" label="Nguồn" required error={errors.source?.message}>
              <Controller
                control={control}
                name="source"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="source" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CUSTOMER_SOURCES.map((value) => (
                        <SelectItem key={value} value={value}>
                          {SOURCE_LABELS[value]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            <FormField id="status" label="Trạng thái" required error={errors.status?.message}>
              <Controller
                control={control}
                name="status"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="status" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CUSTOMER_STATUSES.map((value) => (
                        <SelectItem key={value} value={value}>
                          {STATUS_LABELS[value]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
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
          <Button type="submit" form="customer-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm khách hàng'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
