import { zodResolver } from '@hookform/resolvers/zod'
import { AxiosError } from 'axios'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { loginSchema, useLogin, type LoginForm } from '@/features/auth'
import { getProblemDetail } from '@/lib/apiClient'
import type { ProblemDetail } from '@/types/api'

// Thông báo theo mã lỗi backend trả về
const ERROR_MESSAGES: Record<string, string> = {
  INVALID_CREDENTIALS: 'Email hoặc mật khẩu không đúng.',
  ACCOUNT_DISABLED: 'Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên.',
}

function loginErrorMessage(error: unknown, problem: ProblemDetail | null): string {
  if (problem)
    return ERROR_MESSAGES[problem.code] ?? problem.detail ?? 'Đăng nhập không thành công.'
  // Có phản hồi nhưng không phải dạng lỗi của backend CRM: thường do VITE_API_URL trỏ nhầm máy chủ
  if (error instanceof AxiosError && error.response) {
    return `Máy chủ trả lỗi không đúng định dạng (HTTP ${error.response.status}). Kiểm tra VITE_API_URL.`
  }
  return 'Không kết nối được máy chủ. Vui lòng thử lại sau.'
}

const FORM_FIELDS = ['email', 'password'] as const
const isFormField = (field: string): field is (typeof FORM_FIELDS)[number] =>
  (FORM_FIELDS as readonly string[]).includes(field)

export default function LoginPage() {
  const loginMutation = useLogin()
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginForm>({
    mode: 'onTouched',
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  // Đăng nhập thành công thì GuestOnly tự chuyển trang, ở đây chỉ cần xử lý lỗi
  const onSubmit = (values: LoginForm) =>
    loginMutation.mutate(values, {
      onError: (error) => {
        const problem = getProblemDetail(error)
        if (problem?.code === 'VALIDATION_FAILED') {
          problem.errors?.forEach(({ field, message }) => {
            if (isFormField(field)) setError(field, { message })
          })
          return
        }
        setError('root', { message: loginErrorMessage(error, problem) })
      },
    })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Đăng nhập</CardTitle>
        <CardDescription>Dành cho nhân viên Furniture CRM</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="email" className="text-sm font-medium">
              Email
            </label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              aria-invalid={!!errors.email}
              {...register('email')}
            />
            {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="password" className="text-sm font-medium">
              Mật khẩu
            </label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!errors.password}
              {...register('password')}
            />
            {errors.password && (
              <p className="text-destructive text-sm">{errors.password.message}</p>
            )}
          </div>
          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
          <Button type="submit" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
