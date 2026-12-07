import { fireEvent, screen } from '@testing-library/react'
import { changePassword } from '@/features/auth/api'
import { useAuthStore } from '@/stores/authStore'
import { signInAs } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')

function fill(current: string, next: string, confirm: string) {
  fireEvent.change(screen.getByLabelText(/Mật khẩu hiện tại/), { target: { value: current } })
  fireEvent.change(screen.getByLabelText(/^Mật khẩu mới/), { target: { value: next } })
  fireEvent.change(screen.getByLabelText(/Nhập lại mật khẩu mới/), { target: { value: confirm } })
  fireEvent.click(screen.getByRole('button', { name: 'Đổi mật khẩu' }))
}

describe('AccountPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    signInAs('SALE', 3)
  })

  it('báo lỗi khi mật khẩu nhập lại không khớp', async () => {
    renderApp('/account')
    await screen.findByRole('button', { name: 'Đổi mật khẩu' })

    fill('Cu@123456', 'Moi@123456', 'Khac@123456')

    expect(await screen.findByText('Mật khẩu nhập lại không khớp')).toBeInTheDocument()
    expect(changePassword).not.toHaveBeenCalled()
  })

  it('báo sai mật khẩu hiện tại ở đúng ô', async () => {
    vi.mocked(changePassword).mockRejectedValue(problemError(400, 'INVALID_CURRENT_PASSWORD'))
    renderApp('/account')
    await screen.findByRole('button', { name: 'Đổi mật khẩu' })

    fill('Sai@123456', 'Moi@123456', 'Moi@123456')

    expect(await screen.findByText('Mật khẩu hiện tại không đúng.')).toBeInTheDocument()
  })

  it('đổi xong thì thay token mới để không bị đăng xuất', async () => {
    vi.mocked(changePassword).mockResolvedValue({
      accessToken: 'new-access',
      tokenType: 'Bearer',
      expiresIn: 900,
      refreshToken: 'new-refresh',
      refreshExpiresIn: 1_209_600,
    })
    renderApp('/account')
    await screen.findByRole('button', { name: 'Đổi mật khẩu' })

    fill('Cu@123456', 'Moi@123456', 'Moi@123456')

    expect(await screen.findByText('Đã đổi mật khẩu.')).toBeInTheDocument()
    expect(useAuthStore.getState()).toMatchObject({
      accessToken: 'new-access',
      refreshToken: 'new-refresh',
    })
  })
})
