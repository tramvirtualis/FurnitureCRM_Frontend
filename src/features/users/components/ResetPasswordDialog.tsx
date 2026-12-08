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
import { applyServerErrors } from '@/lib/formErrors'
import { useResetUserPassword } from '../hooks'
import { resetPasswordSchema, type ResetPasswordFormValues } from '../schemas'
import type { User } from '../types'

type Props = {
  // null là đóng hộp thoại
  user: User | null
  onClose: () => void
}

export default function ResetPasswordDialog({ user, onClose }: Props) {
  const mutation = useResetUserPassword()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { newPassword: '' },
  })

  useEffect(() => {
    if (user) reset({ newPassword: '' })
  }, [user, reset])

  const onSubmit = (values: ResetPasswordFormValues) => {
    if (!user) return
    mutation.mutate(
      { id: user.id, newPassword: values.newPassword },
      {
        onSuccess: onClose,
        onError: (error) => applyServerErrors(error, setError, ['newPassword']),
      },
    )
  }

  return (
    <Dialog open={!!user} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Đặt lại mật khẩu</DialogTitle>
          <DialogDescription>
            {user?.fullName} sẽ bị đăng xuất khỏi mọi thiết bị và đăng nhập lại bằng mật khẩu mới.
          </DialogDescription>
        </DialogHeader>
        <form
          id="reset-password-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField
            id="reset-newPassword"
            label="Mật khẩu mới"
            required
            error={errors.newPassword?.message}
          >
            <Input
              id="reset-newPassword"
              type="password"
              autoComplete="new-password"
              aria-invalid={!!errors.newPassword}
              {...register('newPassword')}
            />
          </FormField>
          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Hủy
          </Button>
          <Button type="submit" form="reset-password-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : 'Đặt lại mật khẩu'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
