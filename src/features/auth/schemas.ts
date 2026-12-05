import { z } from 'zod'

// Khớp LoginRequest bên backend (@Email, @NotBlank, giới hạn độ dài)
export const loginSchema = z.object({
  email: z.email('Email không hợp lệ').max(255),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu').max(128),
})

export type LoginForm = z.infer<typeof loginSchema>
