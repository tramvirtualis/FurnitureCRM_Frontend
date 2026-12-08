import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import FormField from '@/components/common/FormField'
import PageHeader from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  changePasswordSchema,
  ROLE_LABELS,
  useChangePassword,
  useCurrentUser,
  type ChangePasswordForm,
} from '@/features/auth'
import { applyServerErrors } from '@/lib/formErrors'

const FIELDS = ['currentPassword', 'newPassword'] as const
const ERRORS = {
  INVALID_CURRENT_PASSWORD: { field: 'currentPassword', message: 'Mật khẩu hiện tại không đúng.' },
} as const

// Trang tài khoản của chính người đang đăng nhập
export default function AccountPage() {
  const { data: user } = useCurrentUser()
  const changePassword = useChangePassword()
  const [changed, setChanged] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ChangePasswordForm>({
    mode: 'onTouched',
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = ({ currentPassword, newPassword }: ChangePasswordForm) => {
    setChanged(false)
    changePassword.mutate(
      { currentPassword, newPassword },
      {
        onSuccess: () => {
          reset()
          setChanged(true)
        },
        onError: (error) => applyServerErrors(error, setError, FIELDS, ERRORS),
      },
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Tài khoản" description={user?.email} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-3 text-sm">
              <div>
                <dt className="text-muted-foreground">Họ tên</dt>
                <dd>{user?.fullName}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Vai trò</dt>
                <dd>{user && ROLE_LABELS[user.role]}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Nhóm</dt>
                <dd>{user?.teamName ?? 'Chưa có nhóm'}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Đổi mật khẩu</CardTitle>
            <CardDescription>
              Các thiết bị khác đang đăng nhập tài khoản này sẽ bị đăng xuất.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
              <FormField
                id="currentPassword"
                label="Mật khẩu hiện tại"
                required
                error={errors.currentPassword?.message}
              >
                <Input
                  id="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  aria-invalid={!!errors.currentPassword}
                  {...register('currentPassword')}
                />
              </FormField>
              <FormField
                id="newPassword"
                label="Mật khẩu mới"
                required
                error={errors.newPassword?.message}
              >
                <Input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={!!errors.newPassword}
                  {...register('newPassword')}
                />
              </FormField>
              <FormField
                id="confirmPassword"
                label="Nhập lại mật khẩu mới"
                required
                error={errors.confirmPassword?.message}
              >
                <Input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  aria-invalid={!!errors.confirmPassword}
                  {...register('confirmPassword')}
                />
              </FormField>
              {errors.root && (
                <p role="alert" className="text-destructive text-sm">
                  {errors.root.message}
                </p>
              )}
              {changed && (
                <p role="status" className="text-success text-sm">
                  Đã đổi mật khẩu.
                </p>
              )}
              <Button type="submit" className="self-start" disabled={changePassword.isPending}>
                {changePassword.isPending ? 'Đang lưu...' : 'Đổi mật khẩu'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
