import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { changeProjectStage, getProjectBoard, searchProjects } from '@/features/projects/api'
import { aProject, aProjectBoard, aProjectSummary, pageOf, signInAs, aStore } from '@/test/fixtures'
import { renderApp } from '@/test/renderApp'
import { searchStores } from '@/features/stores/api'

vi.mock('@/features/auth/api')
vi.mock('@/features/projects/api')
vi.mock('@/features/stores/api')

// jsdom không có DataTransfer; đủ để bảng gọi setData
const dataTransfer = () => ({ setData: vi.fn(), effectAllowed: '' })

function drag(card: HTMLElement, column: HTMLElement) {
  fireEvent.dragStart(card, { dataTransfer: dataTransfer() })
  fireEvent.dragOver(column, { dataTransfer: dataTransfer() })
  fireEvent.drop(column, { dataTransfer: dataTransfer() })
}

const column = (name: RegExp) => screen.getByRole('region', { name })
const cardOf = (code: string) => screen.getByRole('link', { name: code }).closest('article')!

describe('ProjectsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchStores).mockResolvedValue(
      pageOf([aStore(), aStore({ id: 2, code: 'HN', name: 'Chi nhánh Hà Nội' })]),
    )
    vi.mocked(getProjectBoard).mockResolvedValue(aProjectBoard())
    vi.mocked(changeProjectStage).mockResolvedValue(aProject({ stage: 'DESIGN' }))
  })

  it('bảng theo giai đoạn: cột có số dự án, thẻ có khách và hạn bàn giao', async () => {
    signInAs('SALE', 3)
    renderApp('/projects')

    const survey = await screen.findByRole('region', { name: 'Khảo sát: 2 dự án' })
    expect(within(survey).getByText('Căn hộ Vinhomes 3PN')).toBeInTheDocument()
    expect(within(survey).getAllByText('Nguyễn Thị Lan')).toHaveLength(2)
    expect(screen.getByRole('region', { name: 'Thiết kế: 1 dự án' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '1 dự án đã hủy' })).toHaveAttribute(
      'href',
      '/projects?view=list&stage=CANCELLED',
    )
    expect(screen.getByRole('button', { name: 'Tạo dự án' })).toBeInTheDocument()
  })

  it('kéo thẻ sang cột liền sau là chuyển giai đoạn; thả vào cột không liền kề thì bỏ qua', async () => {
    signInAs('SALE', 3)
    renderApp('/projects')
    await screen.findByRole('region', { name: /Khảo sát/ })

    drag(cardOf('DA000001'), column(/^Báo giá/))
    expect(changeProjectStage).not.toHaveBeenCalled()

    drag(cardOf('DA000001'), column(/^Thiết kế/))
    await waitFor(() => expect(changeProjectStage).toHaveBeenCalledWith(1, 'DESIGN', null, null))
  })

  it('kéo lùi về cột trước phải ghi lý do', async () => {
    signInAs('MANAGER', 2)
    renderApp('/projects')
    await screen.findByRole('region', { name: /Thiết kế/ })

    drag(cardOf('DA000003'), column(/^Khảo sát/))
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lùi giai đoạn' }))
    expect(await within(dialog).findByText('Vui lòng ghi lý do lùi giai đoạn')).toBeInTheDocument()
    expect(changeProjectStage).not.toHaveBeenCalled()

    fireEvent.change(within(dialog).getByLabelText(/Lý do lùi giai đoạn/), {
      target: { value: 'Khách đổi mặt bằng' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lùi giai đoạn' }))
    await waitFor(() =>
      expect(changeProjectStage).toHaveBeenCalledWith(3, 'SURVEY', 'Khách đổi mặt bằng', null),
    )
  })

  it('nhân viên thiết kế không tạo dự án', async () => {
    signInAs('DESIGNER', 7)
    renderApp('/projects')

    await screen.findByRole('region', { name: /Khảo sát/ })
    expect(screen.queryByRole('button', { name: 'Tạo dự án' })).not.toBeInTheDocument()
  })

  it('dạng danh sách đọc bộ lọc từ URL', async () => {
    signInAs('ADMIN')
    vi.mocked(searchProjects).mockResolvedValue(pageOf([aProjectSummary({ stage: 'CANCELLED' })]))
    renderApp('/projects?view=list&stage=CANCELLED&q=vinhomes')

    const row = (await screen.findByRole('link', { name: 'DA000001' })).closest('tr')!
    expect(within(row).getByText('Đã hủy')).toBeInTheDocument()
    expect(searchProjects).toHaveBeenCalledWith(
      expect.objectContaining({ stage: 'CANCELLED', q: 'vinhomes', page: 0 }),
    )
    expect(screen.getByRole('button', { name: 'Danh sách' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('lọc chi nhánh dùng chung cho bảng và danh sách', async () => {
    signInAs('MANAGER', 2)
    renderApp('/projects?storeId=2')

    await waitFor(() => expect(getProjectBoard).toHaveBeenCalledWith('DESIGN_AND_BUILD', 2))
    fireEvent.click(await screen.findByRole('button', { name: 'Danh sách' }))
    await waitFor(() =>
      expect(vi.mocked(searchProjects).mock.lastCall?.[0]).toMatchObject({ storeId: 2 }),
    )
  })

  it('mỗi loại dự án một bảng: chuyển sang bảng chỉ thiết kế', async () => {
    signInAs('SALE', 3)
    renderApp('/projects')

    const tabs = await screen.findByRole('group', { name: 'Loại dự án' })
    expect(within(tabs).getByRole('button', { name: 'Thiết kế và thi công' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    fireEvent.click(within(tabs).getByRole('button', { name: 'Chỉ thiết kế' }))
    await waitFor(() => expect(getProjectBoard).toHaveBeenLastCalledWith('DESIGN_ONLY', undefined))
  })
})
