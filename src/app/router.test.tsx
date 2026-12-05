import { screen } from '@testing-library/react'
import { getCurrentUser } from '@/features/auth/api'
import { useAuthStore } from '@/stores/authStore'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')

describe('chặn trang theo đăng nhập', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession()
    vi.mocked(getCurrentUser).mockResolvedValue({
      id: 1,
      email: 'admin@mocan.vn',
      fullName: 'Quản trị',
      role: 'ADMIN',
      teamId: null,
      active: true,
    })
  })

  it('đưa về trang đăng nhập khi chưa đăng nhập mà mở trang cần đăng nhập', async () => {
    const { router } = renderApp('/')

    expect(await screen.findByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })

  it('không cho vào lại trang đăng nhập khi đã đăng nhập', async () => {
    useAuthStore.getState().setTokens('access', 'refresh')

    const { router } = renderApp('/login')

    expect(await screen.findByRole('heading', { name: 'Tổng quan' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('về trang đăng nhập khi phiên bị xóa (refresh token hết hạn)', async () => {
    useAuthStore.getState().setTokens('access', 'refresh')
    const { router } = renderApp('/')
    expect(await screen.findByRole('heading', { name: 'Tổng quan' })).toBeInTheDocument()

    useAuthStore.getState().clearSession()

    expect(await screen.findByRole('button', { name: 'Đăng nhập' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
  })
})
