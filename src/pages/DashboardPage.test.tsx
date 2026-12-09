import { fireEvent, screen, within } from '@testing-library/react'
import { getDashboardSummary } from '@/features/dashboard/api'
import { aDashboardSummary, signInAs } from '@/test/fixtures'
import { renderApp } from '@/test/renderApp'

vi.mock('@/features/auth/api')
vi.mock('@/features/dashboard/api')

describe('DashboardPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(getDashboardSummary).mockResolvedValue(aDashboardSummary())
  })

  it('hiện tiền thu tháng này so với cả tháng trước và các ô số liệu dẫn tới danh sách', async () => {
    signInAs('MANAGER', 2)
    renderApp('/')

    expect(await screen.findByText('Số liệu của các nhóm bạn quản lý')).toBeInTheDocument()
    // Số chính ngay dưới nhãn "Tháng này" (bảng ẩn cho trình đọc màn hình cũng có số này)
    expect((await screen.findByText('Tháng này')).nextElementSibling).toHaveTextContent(
      /^99\.000\.000/,
    )
    // Không so tăng giảm % với tháng chưa hết; nói đã đạt bao nhiêu phần của cả tháng trước
    expect(screen.getByRole('progressbar', { name: /so với cả tháng trước/ })).toHaveAttribute(
      'aria-valuenow',
      '75',
    )
    expect(screen.getByText(/cả tháng trước/)).toHaveTextContent('Đã bằng 75% cả tháng trước')

    expect(screen.getByRole('link', { name: /Đơn chờ giao\s*5/ })).toHaveAttribute(
      'href',
      '/orders?status=CONFIRMED',
    )
    expect(screen.getByRole('link', { name: /Còn phải thu\s*41,9 tr/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Cần hoàn tiền\s*1/ })).toHaveTextContent(
      /Đang giữ 10\.000\.000/,
    )
    // Công ty đã làm đủ các bước khởi đầu thì không hiện thẻ khởi đầu
    expect(screen.queryByRole('region', { name: 'Bắt đầu sử dụng' })).not.toBeInTheDocument()
  })

  it('biểu đồ có bảng số liệu cho trình đọc màn hình', async () => {
    signInAs('SALE', 3)
    renderApp('/')

    const table = await screen.findByRole('table', { name: 'Tiền thu theo tháng' })
    const rows = within(table).getAllByRole('row')
    expect(rows).toHaveLength(7)
    expect(rows[6]).toHaveTextContent(/Tháng 12\/2026\s*99\.000\.000/)
  })

  it('hàng sắp hết: hết hàng trước, bấm dòng mở đúng mặt hàng ở tồn kho', async () => {
    signInAs('SALE', 3)
    renderApp('/')

    const out = await screen.findByRole('link', { name: /Ghế ăn Mia.*Hết hàng/ })
    expect(out).toHaveAttribute('href', '/inventory?q=GH-MIA-DEN&warehouseId=3')
    expect(screen.getByRole('link', { name: /Sofa góc Elba.*Còn 2/ })).toBeInTheDocument()
    expect(screen.getByText('Và 4 mặt hàng khác.')).toBeInTheDocument()
  })

  it('công ty mới: hiện các bước khởi đầu, bước nào xong thì đánh dấu', async () => {
    signInAs('ADMIN')
    vi.mocked(getDashboardSummary).mockResolvedValue(
      aDashboardSummary({ onboarding: { hasProducts: true, hasStock: false, hasOrders: false } }),
    )
    const { router } = renderApp('/')

    const start = await screen.findByRole('region', { name: 'Bắt đầu sử dụng' })
    expect(within(start).getByText('1/3 mục')).toBeInTheDocument()
    fireEvent.click(within(start).getByRole('button', { name: 'Làm ngay: nhập hàng vào kho' }))
    expect(router.state.location.pathname).toBe('/inventory')
  })

  it('nhân viên thiết kế không gọi số liệu bán hàng', async () => {
    signInAs('DESIGNER')
    renderApp('/')

    expect(
      await screen.findByText('Trang tổng quan bán hàng dành cho kinh doanh và quản lý'),
    ).toBeInTheDocument()
    expect(getDashboardSummary).not.toHaveBeenCalled()
  })

  it('đầu tháng chưa thu đồng nào thì không hiện thanh trống', async () => {
    signInAs('SALE', 3)
    vi.mocked(getDashboardSummary).mockResolvedValue(
      aDashboardSummary({
        revenue: { ...aDashboardSummary().revenue, thisMonth: 0 },
      }),
    )
    renderApp('/')

    expect(await screen.findByText(/Tháng này chưa có phiếu thu/)).toHaveTextContent(
      /Cả tháng trước thu 132\.000\.000/,
    )
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('cơ cấu tiền thu và nguồn khách: đủ mọi nhóm kèm số và phần trăm', async () => {
    signInAs('ADMIN')
    renderApp('/')

    const byMethod = await screen.findByRole('table', { name: 'Tiền thu theo hình thức' })
    const rows = within(byMethod).getAllByRole('row')
    expect(rows.map((row) => row.textContent)).toEqual([
      'Tiền mặt210 tr41%',
      'Chuyển khoản300,7 tr59%',
      // Hình thức chưa thu đồng nào vẫn có mặt để thấy kênh chưa dùng
      'Quẹt thẻChưa có0%',
    ])
    const bySource = screen.getByRole('table', { name: 'Khách theo nguồn' })
    expect(within(bySource).getByRole('row', { name: /Facebook/ })).toHaveTextContent(
      'Facebook8 khách27%',
    )
  })
})
