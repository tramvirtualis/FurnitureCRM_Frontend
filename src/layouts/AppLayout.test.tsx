import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { signInAs } from '@/test/fixtures'
import { useUiStore } from '@/stores/uiStore'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
// Trang đích sau khi bấm menu không cần dữ liệu thật
vi.mock('@/features/teams/api')

describe('AppLayout', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    useUiStore.setState({ sidebarCollapsed: false })
  })

  it('menu chia theo nhóm và chỉ hiện mục đúng vai trò', async () => {
    signInAs('SALE')
    renderApp('/')

    const nav = await screen.findByRole('navigation', { name: 'Điều hướng chính' })
    // Mục theo vai trò hiện sau khi tải xong người dùng
    expect(await within(nav).findByRole('link', { name: 'Đơn hàng' })).toHaveAttribute(
      'href',
      '/orders',
    )
    expect(within(nav).getByText('Hàng hóa')).toBeInTheDocument()
    // Nhóm quản trị không còn mục nào cho nhân viên kinh doanh thì ẩn luôn
    expect(within(nav).queryByText('Quản trị')).not.toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: 'Nhân viên' })).not.toBeInTheDocument()
    // Hồ sơ ở đầu thanh bên dẫn tới trang tài khoản
    const profile = screen.getByRole('link', { name: /Người dùng SALE/ })
    expect(profile).toHaveAttribute('href', '/account')
    expect(within(profile).getByText('sale@mocan.vn')).toBeInTheDocument()
    expect(screen.getByText('Xin chào, SALE!')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Đăng xuất' })).toBeInTheDocument()
  })

  it('menu trượt trên điện thoại đóng lại sau khi chọn trang', async () => {
    signInAs('MANAGER')
    const { router } = renderApp('/')

    fireEvent.click(await screen.findByRole('button', { name: 'Mở menu' }))
    const sheet = await screen.findByRole('dialog')
    fireEvent.click(await within(sheet).findByRole('link', { name: 'Nhóm' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(router.state.location.pathname).toBe('/teams')
  })

  it('thu gọn thanh bên chỉ còn icon, vẫn đọc được tên mục và nhớ lựa chọn', async () => {
    signInAs('ADMIN')
    renderApp('/')

    const toggle = await screen.findByRole('button', { name: 'Thu gọn menu' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    fireEvent.click(toggle)

    expect(screen.getByRole('button', { name: 'Mở rộng menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    const nav = screen.getByRole('navigation', { name: 'Điều hướng chính' })
    // Tên mục ẩn khỏi mắt nhưng vẫn là tên của link, rê chuột thì hiện
    expect(within(nav).getByRole('link', { name: 'Sản phẩm' })).toHaveAttribute('title', 'Sản phẩm')
    expect(useUiStore.getState().sidebarCollapsed).toBe(true)
  })
})
