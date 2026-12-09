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
import { Textarea } from '@/components/ui/textarea'
import { useCurrentUser } from '@/features/auth'
import { CustomerPicker } from '@/features/customers'
import { parsePrice } from '@/features/products/schemas'
import { STORE_ERRORS, useStoreOptions, withCurrentStore } from '@/features/stores'
import { useDesignerOptions } from '@/features/users'
import { applyServerErrors } from '@/lib/formErrors'
import { formatVND } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useCreateProject, useUpdateProject } from '../hooks'
import { canChangeType, PROJECT_TYPE_LABELS } from '../labels'
import {
  emptyProjectForm,
  projectFormSchema,
  toProjectForm,
  toProjectRequest,
  type ProjectFormValues,
} from '../schemas'
import { PROJECT_TYPES, type Project, type ProjectType } from '../types'

// Nói rõ mỗi loại đi qua những gì để người tạo chọn đúng
const TYPE_HINTS: Record<ProjectType, string> = {
  DESIGN_AND_BUILD: 'Thiết kế, báo giá, sản xuất, lắp đặt, nghiệm thu và bàn giao',
  DESIGN_ONLY: 'Khách tự thi công; dự án xong khi bàn giao hồ sơ thiết kế',
}

const FIELDS = [
  'name',
  'type',
  'customerId',
  'storeId',
  'designerId',
  'address',
  'budget',
  'expectedHandoverDate',
  'description',
] as const
const ERRORS = {
  ...STORE_ERRORS,
  TYPE_CHANGE_NOT_ALLOWED: {
    field: 'type',
    message: 'Chỉ đổi loại dự án khi còn ở giai đoạn khảo sát hoặc thiết kế.',
  },
  INVALID_CUSTOMER: {
    field: 'customerId',
    message: 'Khách hàng không tồn tại hoặc không thuộc phạm vi của bạn.',
  },
  INVALID_DESIGNER: { field: 'designerId', message: 'Nhà thiết kế không còn làm việc.' },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Có dự án là sửa, không có là tạo mới
  project?: Project
  // Tạo từ trang khách: chọn sẵn khách
  customer?: { id: number; label: string }
  onSaved?: (project: Project) => void
}

export default function ProjectFormDialog({
  open,
  onOpenChange,
  project,
  customer,
  onSaved,
}: Props) {
  const isEdit = !!project
  const create = useCreateProject()
  const update = useUpdateProject(project?.id ?? 0)
  const mutation = isEdit ? update : create

  // Danh sách nhân viên chỉ mở cho ADMIN, MANAGER; SALE tạo dự án thì quản lý giao nhà thiết kế sau
  const { data: currentUser } = useCurrentUser()
  const canAssignDesigner = currentUser?.role === 'ADMIN' || currentUser?.role === 'MANAGER'
  const { data: designers = [] } = useDesignerOptions(open && canAssignDesigner)
  const designerOptions = designers.map((user) => ({
    value: String(user.id),
    label: user.fullName,
  }))
  // Nhà thiết kế đang giao có thể đã nghỉ nhưng vẫn cần hiện tên
  if (project?.designerId && !designers.some((user) => user.id === project.designerId)) {
    designerOptions.unshift({
      value: String(project.designerId),
      label: project.designerName ?? `#${project.designerId}`,
    })
  }

  const { data: stores = [] } = useStoreOptions({ enabled: open })
  const storeOptions = withCurrentStore(stores, project?.storeId, project?.storeName)

  // So theo giá trị: trang cha có thể tạo object khách mới mỗi lần render, không được làm form reset
  const presetId = customer?.id
  const presetLabel = customer?.label
  const defaults = () => (project ? toProjectForm(project) : emptyProjectForm(customer))
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { errors },
  } = useForm<ProjectFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(projectFormSchema),
    defaultValues: defaults(),
  })
  const budget = parsePrice(useWatch({ control, name: 'budget' }))
  const typeLocked = isEdit && !canChangeType(project.stage)
  const customerLabel = useWatch({ control, name: 'customerLabel' })

  // Mỗi lần mở lại thì nạp dữ liệu mới nhất, bỏ lỗi cũ
  useEffect(() => {
    if (!open) return
    const preset = presetId === undefined ? undefined : { id: presetId, label: presetLabel ?? '' }
    reset(project ? toProjectForm(project) : emptyProjectForm(preset))
  }, [open, project, presetId, presetLabel, reset])

  const onSubmit = (values: ProjectFormValues) =>
    mutation.mutate(toProjectRequest(values), {
      onSuccess: (saved) => {
        onOpenChange(false)
        onSaved?.(saved)
      },
      onError: (error) => applyServerErrors(error, setError, FIELDS, ERRORS),
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Sửa dự án' : 'Tạo dự án'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? project.code
              : 'Dự án bắt đầu ở giai đoạn khảo sát và thuộc sale đang phụ trách khách.'}
          </DialogDescription>
        </DialogHeader>

        <form
          id="project-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField id="project-name" label="Tên dự án" required error={errors.name?.message}>
            <Input
              id="project-name"
              placeholder="Căn hộ Vinhomes Central Park 3PN"
              aria-invalid={!!errors.name}
              {...register('name')}
            />
          </FormField>
          <fieldset className="flex flex-col gap-2" disabled={typeLocked}>
            <legend className="mb-2 text-sm font-medium">Loại dự án</legend>
            <Controller
              control={control}
              name="type"
              render={({ field }) => (
                <div className="grid gap-2 sm:grid-cols-2">
                  {PROJECT_TYPES.map((type) => (
                    <label
                      key={type}
                      className={cn(
                        'flex cursor-pointer gap-2.5 rounded-md border p-3 text-sm transition-colors',
                        field.value === type ? 'border-primary bg-primary/5' : 'hover:bg-accent',
                        typeLocked && 'cursor-not-allowed opacity-60',
                      )}
                    >
                      <input
                        type="radio"
                        name="project-type"
                        value={type}
                        checked={field.value === type}
                        onChange={() => field.onChange(type)}
                        className="accent-primary mt-0.5"
                      />
                      <span>
                        <span className="block font-medium">{PROJECT_TYPE_LABELS[type]}</span>
                        <span className="text-muted-foreground block text-xs">
                          {TYPE_HINTS[type]}
                        </span>
                      </span>
                    </label>
                  ))}
                </div>
              )}
            />
            {typeLocked && (
              <p className="text-muted-foreground text-xs">
                Dự án đã qua giai đoạn thiết kế nên không đổi loại được.
              </p>
            )}
            {errors.type && (
              <p role="alert" className="text-destructive text-sm">
                {errors.type.message}
              </p>
            )}
          </fieldset>
          <FormField
            id="project-customer"
            label="Khách hàng"
            required
            error={errors.customerId?.message}
            hint={isEdit ? 'Không đổi được khách của dự án' : undefined}
          >
            {isEdit ? (
              <Input id="project-customer" value={customerLabel} disabled />
            ) : (
              <Controller
                control={control}
                name="customerId"
                render={({ field }) => (
                  <CustomerPicker
                    id="project-customer"
                    value={field.value}
                    label={customerLabel}
                    invalid={!!errors.customerId}
                    onChange={(picked) => {
                      field.onChange(picked.id)
                      setValue('customerLabel', picked.label)
                    }}
                  />
                )}
              />
            )}
          </FormField>
          <div className={canAssignDesigner ? 'grid gap-4 sm:grid-cols-2' : 'grid gap-4'}>
            <FormField id="project-store" label="Chi nhánh" error={errors.storeId?.message}>
              <Controller
                control={control}
                name="storeId"
                render={({ field }) => (
                  <OptionSelect
                    id="project-store"
                    value={field.value}
                    onChange={field.onChange}
                    options={storeOptions}
                    emptyLabel={isEdit ? undefined : 'Theo nhóm của sale phụ trách'}
                  />
                )}
              />
            </FormField>
            {canAssignDesigner && (
              <FormField
                id="project-designer"
                label="Nhà thiết kế"
                error={errors.designerId?.message}
              >
                <Controller
                  control={control}
                  name="designerId"
                  render={({ field }) => (
                    <OptionSelect
                      id="project-designer"
                      value={field.value}
                      onChange={field.onChange}
                      options={designerOptions}
                      emptyLabel="Chưa giao"
                    />
                  )}
                />
              </FormField>
            )}
          </div>
          <FormField id="project-address" label="Địa chỉ dự án" error={errors.address?.message}>
            <Input id="project-address" aria-invalid={!!errors.address} {...register('address')} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              id="project-budget"
              label="Ngân sách dự kiến (VND)"
              error={errors.budget?.message}
              hint={budget ? formatVND(budget) : undefined}
            >
              <Input
                id="project-budget"
                inputMode="numeric"
                aria-invalid={!!errors.budget}
                {...register('budget')}
              />
            </FormField>
            <FormField
              id="project-handover"
              label="Ngày bàn giao dự kiến"
              error={errors.expectedHandoverDate?.message}
            >
              <Input
                id="project-handover"
                type="date"
                aria-invalid={!!errors.expectedHandoverDate}
                {...register('expectedHandoverDate')}
              />
            </FormField>
          </div>
          <FormField id="project-description" label="Mô tả" error={errors.description?.message}>
            <Textarea
              id="project-description"
              rows={3}
              placeholder="Phong cách, số phòng, yêu cầu đặc biệt của khách"
              aria-invalid={!!errors.description}
              {...register('description')}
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
          <Button type="submit" form="project-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Tạo dự án'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
