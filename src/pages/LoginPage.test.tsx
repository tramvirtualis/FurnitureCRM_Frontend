import { fireEvent, screen } from '@testing-library/react'
import { getCurrentUser, login } from '@/features/auth/api'
import { useAuthStore } from '@/stores/authStore'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')

function fillAndSubmit(email: string, password: string) {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } })
  fireEvent.change(screen.getByLabelText('Mật khẩu'), { target: { value: password } })
  fireEvent.click(screen.getByRole('button', { name: 'Đăng nhập' }))
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.mocked(login).mockReset()
    vi.mocked(getCurrentUser).mockReset()
    useAuthStore.getState().clearSession()
  })

  it('báo lỗi ngay trên form và không gọi API khi thiếu thông tin', async () => {
    renderApp('/login')

    fillAndSubmit('khong-phai-email', '')

    expect(await screen.findByText('Email không hợp lệ')).toBeInTheDocument()
    expect(screen.getByText('Vui lòng nhập mật khẩu')).toBeInTheDocument()
    expect(login).not.toHaveBeenCalled()
  })

  it('hiện thông báo khi sai email hoặc mật khẩu', async () => {
    vi.mocked(login).mockRejectedValue(problemError(401, 'INVALID_CREDENTIALS'))
    renderApp('/login')

    fillAndSubmit('sale@mocan.vn', 'sai-mat-khau')

    expect(await screen.findByRole('alert')).toHaveTextContent('Email hoặc mật khẩu không đúng.')
    expect(useAuthStore.getState().accessToken).toBeNull()
  })

  it('báo trỏ nhầm máy chủ khi lỗi trả về không đúng dạng của backend CRM', async () => {
    const error = problemError(401, 'X')
    // Dạng lỗi của một backend khác (code là số, không có status)
    ;(error.response as { data: unknown }).data = {
      success: false,
      code: 401,
      message: 'Lỗi của hệ thống khác',
    }
    vi.mocked(login).mockRejectedValue(error)
    renderApp('/login')

    fillAndSubmit('sale@mocan.vn', 'Secret@123')

    expect(await screen.findByRole('alert')).toHaveTextContent('Kiểm tra VITE_API_URL')
  })

  it('hiện thông báo khi tài khoản bị khóa', async () => {
    vi.mocked(login).mockRejectedValue(problemError(403, 'ACCOUNT_DISABLED'))
    renderApp('/login')

    fillAndSubmit('sale@mocan.vn', 'Secret@123')

    expect(await screen.findByRole('alert')).toHaveTextContent('Tài khoản đã bị khóa')
  })

  it('lưu token và vào trang tổng quan khi đăng nhập thành công', async () => {
    vi.mocked(login).mockResolvedValue({
      accessToken: 'access',
      tokenType: 'Bearer',
      expiresIn: 900,
      refreshToken: 'refresh',
      refreshExpiresIn: 1_209_600,
    })
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: 1,
      email: 'sale@mocan.vn',
      fullName: 'Nguyễn Văn A',
      role: 'SALE',
      teamId: null,
      active: true,
    })
    renderApp('/login')

    fillAndSubmit('sale@mocan.vn', 'Secret@123')

    expect(await screen.findByRole('heading', { name: 'Tổng quan' })).toBeInTheDocument()
    expect(await screen.findByText('Nguyễn Văn A')).toBeInTheDocument()
    expect(useAuthStore.getState()).toMatchObject({
      accessToken: 'access',
      refreshToken: 'refresh',
    })
  })
})
