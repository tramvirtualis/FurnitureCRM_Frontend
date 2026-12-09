import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import dayjs from 'dayjs'
import {
  approveMilestone,
  cancelProject,
  changeProjectStage,
  getProject,
  requestRevision,
} from '@/features/projects/api'
import { aProject, signInAs, aStore, pageOf } from '@/test/fixtures'
import { problemError } from '@/test/problem'
import { renderApp } from '@/test/renderApp'
import { searchStores } from '@/features/stores/api'

vi.mock('@/features/auth/api')
vi.mock('@/features/projects/api')
vi.mock('@/features/stores/api')

const DESIGN_HISTORY = [
  ...aProject().history,
  {
    fromStage: 'SURVEY' as const,
    toStage: 'DESIGN' as const,
    note: null,
    changedById: 7,
    changedByName: 'Đỗ Ngọc Khánh',
    changedAt: '2026-12-03T03:00:00Z',
  },
]

// Khách đã duyệt đủ ba mốc thiết kế
const APPROVED = aProject().milestones.map((state) => ({
  ...state,
  approved: true,
  approvedAt: '2026-12-05T03:00:00Z',
  approvedById: 7,
  approvedByName: 'Đỗ Ngọc Khánh',
}))

describe('ProjectDetailPage', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(searchStores).mockResolvedValue(
      pageOf([aStore(), aStore({ id: 2, code: 'HN', name: 'Chi nhánh Hà Nội' })]),
    )
    vi.mocked(getProject).mockResolvedValue(aProject({ stage: 'DESIGN', history: DESIGN_HISTORY }))
  })

  it('hiện giai đoạn hiện tại, lịch sử và thông tin dự án', async () => {
    signInAs('SALE', 3)
    renderApp('/projects/1')

    expect(await screen.findByRole('heading', { name: /Căn hộ Vinhomes 3PN/ })).toBeInTheDocument()
    const steps = screen.getByRole('list', { name: 'Giai đoạn dự án' })
    expect(within(steps).getByText('Thiết kế').closest('li')).toHaveAttribute(
      'aria-current',
      'step',
    )
    const history = screen.getByRole('list', { name: 'Lịch sử giai đoạn' })
    expect(within(history).getAllByRole('listitem')[0]).toHaveTextContent(
      /Chuyển sang Thiết kế.*Đỗ Ngọc Khánh/,
    )
    expect(screen.getByText(/^450.000.000/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Chuyển sang Báo giá/ })).toBeInTheDocument()
  })

  it('chuyển sang giai đoạn sau, lỗi backend thì hiện thông báo', async () => {
    signInAs('SALE', 3)
    vi.mocked(getProject).mockResolvedValue(
      aProject({ stage: 'DESIGN', history: DESIGN_HISTORY, milestones: APPROVED }),
    )
    vi.mocked(changeProjectStage).mockRejectedValue(
      problemError(409, 'INVALID_STAGE_CHANGE', { detail: 'Dự án vừa được người khác chuyển.' }),
    )
    renderApp('/projects/1')

    fireEvent.click(await screen.findByRole('button', { name: /Chuyển sang Báo giá/ }))
    await waitFor(() => expect(changeProjectStage).toHaveBeenCalledWith(1, 'QUOTATION', null, null))
    expect(await screen.findByRole('alert')).toHaveTextContent('Dự án vừa được người khác chuyển.')
  })

  it('lùi giai đoạn và hủy dự án đều bắt buộc ghi lý do', async () => {
    signInAs('MANAGER', 2)
    vi.mocked(cancelProject).mockResolvedValue(
      aProject({ stage: 'CANCELLED', cancelReason: 'Khách chọn đơn vị khác' }),
    )
    renderApp('/projects/1')

    fireEvent.click(await screen.findByRole('button', { name: /Lùi về Khảo sát/ }))
    let dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Lý do lùi giai đoạn/), {
      target: { value: 'Đo lại phòng ngủ' },
    })
    vi.mocked(changeProjectStage).mockResolvedValue(aProject())
    fireEvent.click(within(dialog).getByRole('button', { name: 'Lùi giai đoạn' }))
    await waitFor(() =>
      expect(changeProjectStage).toHaveBeenCalledWith(1, 'SURVEY', 'Đo lại phòng ngủ', null),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: 'Hủy dự án' }))
    dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hủy dự án' }))
    expect(await within(dialog).findByText('Vui lòng ghi lý do hủy')).toBeInTheDocument()
    fireEvent.change(within(dialog).getByLabelText(/Lý do hủy/), {
      target: { value: 'Khách chọn đơn vị khác' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Hủy dự án' }))
    await waitFor(() => expect(cancelProject).toHaveBeenCalledWith(1, 'Khách chọn đơn vị khác'))
    expect(await screen.findByText('Dự án đã hủy: Khách chọn đơn vị khác')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Chuyển sang/ })).not.toBeInTheDocument()
  })

  it('nhà thiết kế được chuyển giai đoạn nhưng không sửa, không hủy', async () => {
    signInAs('DESIGNER', 7)
    renderApp('/projects/1')

    expect(await screen.findByRole('button', { name: /Chuyển sang Báo giá/ })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sửa' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Hủy dự án' })).not.toBeInTheDocument()
  })

  it('dự án đã bàn giao thì không còn thao tác nào', async () => {
    signInAs('ADMIN')
    vi.mocked(getProject).mockResolvedValue(aProject({ stage: 'HANDOVER' }))
    renderApp('/projects/1')

    await screen.findByRole('heading', { name: /Căn hộ Vinhomes 3PN/ })
    expect(
      screen.queryByRole('button', { name: /Chuyển sang|Lùi về|Sửa|Hủy dự án/ }),
    ).not.toBeInTheDocument()
  })

  it('báo không tìm thấy khi dự án ngoài phạm vi', async () => {
    signInAs('SALE', 9)
    vi.mocked(getProject).mockRejectedValue(problemError(404, 'PROJECT_NOT_FOUND'))
    renderApp('/projects/99')

    expect(await screen.findByRole('heading', { name: 'Không tìm thấy dự án' })).toBeInTheDocument()
  })

  it('thiết kế chưa duyệt đủ thì khóa nút chuyển; ghi khách duyệt và khách muốn sửa', async () => {
    signInAs('SALE', 3)
    vi.mocked(approveMilestone).mockResolvedValue(aProject({ stage: 'DESIGN' }))
    vi.mocked(requestRevision).mockResolvedValue(aProject({ stage: 'DESIGN' }))
    renderApp('/projects/1')

    expect(await screen.findByRole('button', { name: /Chuyển sang Báo giá/ })).toBeDisabled()
    expect(screen.getByText(/Còn 3 mốc thiết kế chờ khách duyệt/)).toBeInTheDocument()
    const panel = screen.getByRole('region', { name: 'Duyệt thiết kế' })
    expect(within(panel).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '0')

    fireEvent.click(within(panel).getAllByRole('button', { name: 'Khách duyệt' })[0]!)
    await waitFor(() => expect(approveMilestone).toHaveBeenCalledWith(1, 'LAYOUT_2D', null))

    fireEvent.click(within(panel).getAllByRole('button', { name: 'Khách muốn sửa' })[1]!)
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: 'Ghi yêu cầu sửa' }))
    expect(await within(dialog).findByText('Vui lòng ghi nội dung cần sửa')).toBeInTheDocument()
    fireEvent.change(within(dialog).getByLabelText(/Nội dung cần sửa/), {
      target: { value: 'Đổi sofa sang màu kem' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Ghi yêu cầu sửa' }))
    await waitFor(() =>
      expect(requestRevision).toHaveBeenCalledWith(1, 'RENDER_3D', 'Đổi sofa sang màu kem'),
    )
  })

  it('nghiệm thu: chưa đạt thì về lắp đặt kèm hạng mục cần sửa; đạt thì bàn giao với hạn bảo hành', async () => {
    signInAs('SALE', 3)
    vi.mocked(getProject).mockResolvedValue(aProject({ stage: 'ACCEPTANCE' }))
    vi.mocked(changeProjectStage).mockResolvedValue(aProject({ stage: 'ACCEPTANCE' }))
    renderApp('/projects/1')

    fireEvent.click(await screen.findByRole('button', { name: 'Cần sửa, về lắp đặt' }))
    let dialog = await screen.findByRole('dialog')
    fireEvent.change(within(dialog).getByLabelText(/Hạng mục cần sửa/), {
      target: { value: 'Cửa tủ bếp lệch' },
    })
    fireEvent.click(within(dialog).getByRole('button', { name: 'Về lắp đặt' }))
    await waitFor(() =>
      expect(changeProjectStage).toHaveBeenCalledWith(1, 'INSTALLATION', 'Cửa tủ bếp lệch', null),
    )
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    fireEvent.click(screen.getByRole('button', { name: /Chuyển sang Bàn giao/ }))
    dialog = await screen.findByRole('dialog')
    const inAYear = dayjs().add(12, 'month').format('YYYY-MM-DD')
    expect(within(dialog).getByLabelText(/Bảo hành đến ngày/)).toHaveValue(inAYear)
    fireEvent.click(within(dialog).getByRole('button', { name: 'Bàn giao' }))
    await waitFor(() =>
      expect(changeProjectStage).toHaveBeenLastCalledWith(1, 'HANDOVER', null, inAYear),
    )
  })

  it('dự án chỉ thiết kế kết thúc ở bàn giao hồ sơ thiết kế', async () => {
    signInAs('SALE', 3)
    vi.mocked(getProject).mockResolvedValue(
      aProject({ type: 'DESIGN_ONLY', stage: 'DESIGN', milestones: APPROVED }),
    )
    renderApp('/projects/1')

    expect(
      await screen.findByRole('button', { name: /Chuyển sang Bàn giao thiết kế/ }),
    ).toBeEnabled()
    const steps = screen.getByRole('list', { name: 'Giai đoạn dự án' })
    expect(within(steps).getAllByRole('listitem')).toHaveLength(3)
    expect(screen.getByText('Chỉ thiết kế')).toBeInTheDocument()
  })

  it('đã bàn giao thi công thì hiện hạn bảo hành còn bao nhiêu ngày', async () => {
    signInAs('SALE', 3)
    vi.mocked(getProject).mockResolvedValue(
      aProject({ stage: 'HANDOVER', warrantyUntil: dayjs().add(30, 'day').format('YYYY-MM-DD') }),
    )
    renderApp('/projects/1')
    expect(await screen.findByText(/còn 30 ngày/)).toBeInTheDocument()
  })
})
