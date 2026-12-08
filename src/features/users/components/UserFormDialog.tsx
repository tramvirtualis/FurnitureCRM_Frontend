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
import { ROLE_LABELS, ROLES } from '@/features/auth'
import { ALL_TEAMS, useTeams } from '@/features/teams/hooks'
import { applyServerErrors } from '@/lib/formErrors'
import { useCreateUser, useUpdateUser } from '../hooks'
import {
  toCreateUserRequest,
  toUpdateUserRequest,
  toUserForm,
  userFormSchema,
  type UserFormValues,
} from '../schemas'
import type { User } from '../types'

const FIELDS = ['email', 'fullName', 'role', 'teamId', 'password'] as const
const ERRORS = {
  EMAIL_EXISTS: { field: 'email', message: 'Email này đã có tài khoản khác dùng.' },
  INVALID_TEAM: { field: 'teamId', message: 'Nhóm không còn tồn tại.' },
  LAST_ADMIN: {
    field: 'role',
    message: 'Đây là quản trị viên cuối cùng, không thể đổi sang vai trò khác.',
  },
} as const

const ROLE_OPTIONS = ROLES.map((role) => ({ value: role, label: ROLE_LABELS[role] }))

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Có nhân viên là sửa, không có là thêm mới
  user?: User
}

export default function UserFormDialog({ open, onOpenChange, user }: Props) {
  const isEdit = !!user
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser(user?.id ?? 0)
  const isPending = createMutation.isPending || updateMutation.isPending
  const { data: teams } = useTeams(ALL_TEAMS, open)
  const teamOptions = (teams?.content ?? []).map((t) => ({ value: String(t.id), label: t.name }))

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<UserFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(userFormSchema(isEdit)),
    defaultValues: toUserForm(user),
  })

  useEffect(() => {
    if (open) reset(toUserForm(user))
  }, [open, user, reset])

  const onError = (error: unknown) => applyServerErrors(error, setError, FIELDS, ERRORS)
  const onSuccess = () => onOpenChange(false)
  const onSubmit = (values: UserFormValues) =>
    isEdit
      ? updateMutation.mutate(toUpdateUserRequest(values), { onSuccess, onError })
      : createMutation.mutate(toCreateUserRequest(values), { onSuccess, onError })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Sửa nhân viên' : 'Thêm nhân viên'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? user.email
              : 'Nhân viên đăng nhập bằng email và mật khẩu ban đầu này, rồi tự đổi mật khẩu.'}
          </DialogDescription>
        </DialogHeader>

        <form
          id="user-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField id="user-fullName" label="Họ tên" required error={errors.fullName?.message}>
            <Input id="user-fullName" aria-invalid={!!errors.fullName} {...register('fullName')} />
          </FormField>
          <FormField id="user-email" label="Email" required error={errors.email?.message}>
            <Input
              id="user-email"
              type="email"
              autoComplete="off"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="user-role" label="Vai trò" required error={errors.role?.message}>
              <Controller
                control={control}
                name="role"
                render={({ field }) => (
                  <OptionSelect
                    id="user-role"
                    value={field.value}
                    onChange={field.onChange}
                    options={ROLE_OPTIONS}
                  />
                )}
              />
            </FormField>
            <FormField id="user-team" label="Nhóm" error={errors.teamId?.message}>
              <Controller
                control={control}
                name="teamId"
                render={({ field }) => (
                  <OptionSelect
                    id="user-team"
                    value={field.value}
                    onChange={field.onChange}
                    options={teamOptions}
                    emptyLabel="Chưa có nhóm"
                  />
                )}
              />
            </FormField>
          </div>
          {!isEdit && (
            <FormField
              id="user-password"
              label="Mật khẩu ban đầu"
              required
              error={errors.password?.message}
            >
              <Input
                id="user-password"
                type="password"
                autoComplete="new-password"
                aria-invalid={!!errors.password}
                {...register('password')}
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
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
            Hủy
          </Button>
          <Button type="submit" form="user-form" disabled={isPending}>
            {isPending ? 'Đang lưu...' : isEdit ? 'Lưu thay đổi' : 'Thêm nhân viên'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
