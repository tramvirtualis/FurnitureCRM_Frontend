import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useCurrentUser } from '@/features/auth'
import { useAssignableOwners } from '@/features/users/hooks'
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

const FIELDS = ['fullName', 'phone', 'email', 'address', 'source', 'status', 'ownerId'] as const

const ERRORS = {
  CUSTOMER_PHONE_EXISTS: {
    field: 'phone',
    message: 'Số điện thoại này đã có khách hàng khác dùng.',
  },
  INVALID_PHONE: { field: 'phone', message: 'Cần số di động Việt Nam 10 số, ví dụ 0912 345 678.' },
  INVALID_OWNER: {
    field: 'ownerId',
    message: 'Người phụ trách không hợp lệ hoặc không thuộc nhóm của bạn.',
  },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Có khách là sửa, không có là thêm mới
  customer?: Customer
  onSaved?: (customer: Customer) => void
  // id của ô cần đặt con trỏ khi mở (bấm "Thêm" ở thước hồ sơ đầy đủ); không có thì ô đầu tiên
  focusId?: string
}

export default function CustomerFormDialog({
  open,
  onOpenChange,
  customer,
  onSaved,
  focusId,
}: Props) {
  const isEdit = !!customer
  const createMutation = useCreateCustomer()
  const updateMutation = useUpdateCustomer(customer?.id ?? 0)
  const mutation = isEdit ? updateMutation : createMutation

  // Chỉ ADMIN, MANAGER được chọn người phụ trách (khớp luật backend)
  const { data: currentUser } = useCurrentUser()
  const canAssignOwner = currentUser?.role === 'ADMIN' || currentUser?.role === 'MANAGER'
  const { data: owners = [] } = useAssignableOwners(open && canAssignOwner)
  const ownerOptions = owners.map((u) => ({ value: String(u.id), label: u.fullName }))
  // Người đang phụ trách có thể không nằm trong danh sách (đã khóa, ngoài nhóm) nhưng vẫn cần hiện tên
  if (customer?.ownerId && !owners.some((u) => u.id === customer.ownerId)) {
    ownerOptions.unshift({
      value: String(customer.ownerId),
      label: customer.ownerName ?? `#${customer.ownerId}`,
    })
  }

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, touchedFields },
  } = useForm<CustomerFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(customerFormSchema),
    defaultValues: customer ? toCustomerForm(customer) : emptyCustomerForm,
  })

  const phone = useWatch({ control, name: 'phone' })
  const email = useWatch({ control, name: 'email' })

  // Mỗi lần mở lại thì nạp dữ liệu mới nhất, bỏ lỗi cũ
  useEffect(() => {
    if (open) reset(customer ? toCustomerForm(customer) : emptyCustomerForm)
  }, [open, customer, reset])

  const onSubmit = (values: CustomerFormValues) =>
    mutation.mutate(toCustomerRequest(values), {
      onSuccess: (saved) => {
        onOpenChange(false)
        onSaved?.(saved)
      },
      onError: (error) => applyServerErrors(error, setError, FIELDS, ERRORS),
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg"
        onOpenAutoFocus={(event) => {
          const target = focusId ? document.getElementById(focusId) : null
          if (target) {
            event.preventDefault()
            target.focus()
          }
        }}
      >
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Sửa khách hàng' : 'Thêm khách hàng'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? customer.fullName
              : canAssignOwner
                ? 'Chọn người phụ trách hoặc để chưa chia.'
                : 'Khách bạn thêm sẽ do bạn phụ trách.'}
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
            <FormField
              id="phone"
              label="Số điện thoại"
              required
              error={errors.phone?.message}
              valid={!!touchedFields.phone && !!phone.trim()}
            >
              <Input
                id="phone"
                type="tel"
                inputMode="tel"
                aria-invalid={!!errors.phone}
                {...register('phone')}
              />
            </FormField>
            <FormField
              id="email"
              label="Email"
              error={errors.email?.message}
              valid={!!touchedFields.email && !!email.trim()}
            >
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
          {canAssignOwner && (
            <FormField id="ownerId" label="Người phụ trách" error={errors.ownerId?.message}>
              <Controller
                control={control}
                name="ownerId"
                render={({ field }) => (
                  <OptionSelect
                    id="ownerId"
                    value={field.value}
                    onChange={field.onChange}
                    options={ownerOptions}
                    emptyLabel="Chưa chia"
                  />
                )}
              />
            </FormField>
          )}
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
