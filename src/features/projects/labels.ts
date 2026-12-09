import dayjs from 'dayjs'
import type { Role } from '@/features/auth'
import {
  PIPELINES,
  type DesignMilestone,
  type ProjectStage,
  type ProjectSummary,
  type ProjectType,
} from './types'

export const PROJECT_STAGE_LABELS: Record<ProjectStage, string> = {
  SURVEY: 'Khảo sát',
  DESIGN: 'Thiết kế',
  DESIGN_DELIVERED: 'Bàn giao thiết kế',
  QUOTATION: 'Báo giá',
  CONTRACT: 'Hợp đồng',
  PRODUCTION: 'Sản xuất',
  INSTALLATION: 'Lắp đặt',
  ACCEPTANCE: 'Nghiệm thu',
  HANDOVER: 'Bàn giao',
  CANCELLED: 'Đã hủy',
}

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  DESIGN_AND_BUILD: 'Thiết kế và thi công',
  DESIGN_ONLY: 'Chỉ thiết kế',
}

export const MILESTONE_LABELS: Record<DesignMilestone, string> = {
  LAYOUT_2D: 'Mặt bằng 2D',
  RENDER_3D: 'Phối cảnh 3D',
  TECHNICAL_DRAWINGS: 'Hồ sơ kỹ thuật',
}

// Bảo hành mặc định khi bàn giao, khớp backend
export const DEFAULT_WARRANTY_MONTHS = 12

// Khớp phân quyền bên backend: ai cũng xem dự án trong phạm vi; DESIGNER chỉ chuyển giai đoạn dự án được giao
export const canManageProjects = (role: Role | undefined) =>
  role === 'ADMIN' || role === 'MANAGER' || role === 'SALE'

export const isClosed = (stage: ProjectStage) =>
  stage === 'DESIGN_DELIVERED' || stage === 'HANDOVER' || stage === 'CANCELLED'

// Khảo sát, thiết kế có ở cả hai loại nên chỉ lúc đó mới đổi được loại dự án
export const canChangeType = (stage: ProjectStage) => stage === 'SURVEY' || stage === 'DESIGN'

// Giai đoạn liền sau / liền trước theo quy trình của loại dự án; đã đóng thì không có
export function nextStage(stage: ProjectStage, type: ProjectType): ProjectStage | null {
  if (isClosed(stage)) return null
  const pipeline: readonly ProjectStage[] = PIPELINES[type]
  return pipeline[pipeline.indexOf(stage) + 1] ?? null
}

export function previousStage(stage: ProjectStage, type: ProjectType): ProjectStage | null {
  if (isClosed(stage)) return null
  const pipeline: readonly ProjectStage[] = PIPELINES[type]
  const index = pipeline.indexOf(stage)
  return index > 0 ? (pipeline[index - 1] ?? null) : null
}

// Số ngày còn bảo hành (âm là đã hết); null khi chưa bàn giao
export const warrantyDaysLeft = (project: Pick<ProjectSummary, 'warrantyUntil'>) =>
  project.warrantyUntil ? dayjs(project.warrantyUntil).diff(dayjs().startOf('day'), 'day') : null

// Số ngày đã nằm ở giai đoạn hiện tại, tính theo mốc vào giai đoạn backend ghi lại
export const daysInStage = (project: Pick<ProjectSummary, 'stageEnteredAt'>) =>
  dayjs().diff(dayjs(project.stageEnteredAt), 'day')

// Nằm ở một giai đoạn quá số ngày này thì thẻ nhắc màu cảnh báo
export const STALE_STAGE_DAYS = 14
