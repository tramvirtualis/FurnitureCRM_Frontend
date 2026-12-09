import dayjs from 'dayjs'
import type { Role } from '@/features/auth'
import { PROJECT_STAGES, type ProjectStage, type ProjectSummary } from './types'

export const PROJECT_STAGE_LABELS: Record<ProjectStage, string> = {
  SURVEY: 'Khảo sát',
  DESIGN: 'Thiết kế',
  QUOTATION: 'Báo giá',
  CONTRACT: 'Hợp đồng',
  PRODUCTION: 'Sản xuất',
  INSTALLATION: 'Lắp đặt',
  HANDOVER: 'Bàn giao',
  CANCELLED: 'Đã hủy',
}

// Khớp phân quyền bên backend: ai cũng xem dự án trong phạm vi; DESIGNER chỉ chuyển giai đoạn dự án được giao
export const canManageProjects = (role: Role | undefined) =>
  role === 'ADMIN' || role === 'MANAGER' || role === 'SALE'

export const isClosed = (stage: ProjectStage) => stage === 'HANDOVER' || stage === 'CANCELLED'

// Giai đoạn liền sau / liền trước theo thứ tự làm việc; đã đóng thì không có
export function nextStage(stage: ProjectStage): ProjectStage | null {
  if (isClosed(stage)) return null
  return PROJECT_STAGES[PROJECT_STAGES.indexOf(stage) + 1] ?? null
}

export function previousStage(stage: ProjectStage): ProjectStage | null {
  if (isClosed(stage)) return null
  return PROJECT_STAGES[PROJECT_STAGES.indexOf(stage) - 1] ?? null
}

// Số ngày đã nằm ở giai đoạn hiện tại, tính theo mốc vào giai đoạn backend ghi lại
export const daysInStage = (project: Pick<ProjectSummary, 'stageEnteredAt'>) =>
  dayjs().diff(dayjs(project.stageEnteredAt), 'day')

// Nằm ở một giai đoạn quá số ngày này thì thẻ nhắc màu cảnh báo
export const STALE_STAGE_DAYS = 14
