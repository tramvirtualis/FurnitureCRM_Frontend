import { z } from 'zod'

// Khớp LoginRequest bên backend (@Email, @NotBlank, giới hạn độ dài)
export const loginSchema = z.object({
  email: z.email('Email không hợp lệ').max(255),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu').max(128),
})

export type LoginForm = z.infer<typeof loginSchema>

// Mật khẩu mới: 8 đến 128 ký tự, khớp backend
export const newPasswordSchema = z
  .string()
  .min(8, 'Mật khẩu cần ít nhất 8 ký tự')
  .max(128, 'Tối đa 128 ký tự')

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Vui lòng nhập mật khẩu hiện tại').max(128),
    newPassword: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Mật khẩu nhập lại không khớp',
  })
  .refine((values) => values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
  })

export type ChangePasswordForm = z.infer<typeof changePasswordSchema>
