import { z } from 'zod'
import { newPasswordSchema, ROLES } from '@/features/auth'
import type { CreateUserRequest, UpdateUserRequest, User } from './types'

// teamId giữ dạng chuỗi cho ô chọn; '' là chưa thuộc nhóm nào.
// Sửa nhân viên thì không có ô mật khẩu (đặt lại mật khẩu là thao tác riêng).
export const userFormSchema = (isEdit: boolean) =>
  z.object({
    email: z.email('Email không hợp lệ').max(255, 'Tối đa 255 ký tự'),
    fullName: z.string().trim().min(1, 'Vui lòng nhập họ tên').max(150, 'Tối đa 150 ký tự'),
    role: z.enum(ROLES),
    teamId: z.string(),
    password: isEdit ? z.string() : newPasswordSchema,
  })

export type UserFormValues = z.infer<ReturnType<typeof userFormSchema>>

export const resetPasswordSchema = z.object({ newPassword: newPasswordSchema })
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>

export const toUserForm = (user?: User): UserFormValues => ({
  email: user?.email ?? '',
  fullName: user?.fullName ?? '',
  role: user?.role ?? 'SALE',
  teamId: user?.teamId ? String(user.teamId) : '',
  password: '',
})

export const toUpdateUserRequest = (values: UserFormValues): UpdateUserRequest => ({
  email: values.email,
  fullName: values.fullName,
  role: values.role,
  teamId: values.teamId ? Number(values.teamId) : null,
})

export const toCreateUserRequest = (values: UserFormValues): CreateUserRequest => ({
  ...toUpdateUserRequest(values),
  password: values.password,
})
