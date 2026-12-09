// Khớp DTO bên backend (module project)

// Mọi giai đoạn, dùng cho bộ lọc. Thứ tự đi qua tùy loại dự án (PIPELINES);
// bàn giao hồ sơ thiết kế, bàn giao thi công và hủy là trạng thái cuối
export const PROJECT_STAGES = [
  'SURVEY',
  'DESIGN',
  'DESIGN_DELIVERED',
  'QUOTATION',
  'CONTRACT',
  'PRODUCTION',
  'INSTALLATION',
  'ACCEPTANCE',
  'HANDOVER',
  'CANCELLED',
] as const
export type ProjectStage = (typeof PROJECT_STAGES)[number]
export type PipelineStage = Exclude<ProjectStage, 'CANCELLED'>

// Khớp ProjectType bên backend
export const PROJECT_TYPES = ['DESIGN_AND_BUILD', 'DESIGN_ONLY'] as const
export type ProjectType = (typeof PROJECT_TYPES)[number]

// Các giai đoạn theo thứ tự làm việc của từng loại dự án (không gồm hủy); cũng là các cột của bảng kéo thả
export const PIPELINES: Record<ProjectType, readonly PipelineStage[]> = {
  DESIGN_AND_BUILD: [
    'SURVEY',
    'DESIGN',
    'QUOTATION',
    'CONTRACT',
    'PRODUCTION',
    'INSTALLATION',
    'ACCEPTANCE',
    'HANDOVER',
  ],
  DESIGN_ONLY: ['SURVEY', 'DESIGN', 'DESIGN_DELIVERED'],
}

// Các mốc khách duyệt trong giai đoạn thiết kế, theo thứ tự
export const DESIGN_MILESTONES = ['LAYOUT_2D', 'RENDER_3D', 'TECHNICAL_DRAWINGS'] as const
export type DesignMilestone = (typeof DESIGN_MILESTONES)[number]

// Trạng thái một mốc, tính từ nhật ký duyệt (lần ghi gần nhất)
export interface DesignMilestoneState {
  milestone: DesignMilestone
  approved: boolean
  // Số lần khách yêu cầu sửa
  revisionCount: number
  // null khi chưa duyệt
  approvedAt: string | null
  approvedById: number | null
  approvedByName: string | null
}

export interface MilestoneEvent {
  milestone: DesignMilestone
  type: 'APPROVED' | 'REVISION'
  note: string | null
  createdById: number
  createdByName: string | null
  createdAt: string
}

export interface ProjectSummary {
  id: number
  // Mã hiển thị, ví dụ DA000012
  code: string
  name: string
  customerId: number
  // null nếu khách đã bị xóa
  customerName: string | null
  ownerId: number
  ownerName: string | null
  // Chi nhánh nhận dự án
  storeId: number
  storeName: string | null
  designerId: number | null
  designerName: string | null
  type: ProjectType
  stage: ProjectStage
  // Lúc vào giai đoạn hiện tại
  stageEnteredAt: string
  budget: number | null
  // "2027-03-15"
  expectedHandoverDate: string | null
  // Hạn bảo hành "2027-12-31", có từ lúc bàn giao thi công
  warrantyUntil: string | null
  updatedAt: string
}

export interface StageChange {
  // null: lúc tạo dự án
  fromStage: ProjectStage | null
  toStage: ProjectStage
  note: string | null
  changedById: number
  changedByName: string | null
  changedAt: string
}

export interface Project extends ProjectSummary {
  address: string | null
  description: string | null
  cancelReason: string | null
  // Cũ trước
  history: StageChange[]
  // Đủ ba mốc theo thứ tự 2D, 3D, hồ sơ kỹ thuật
  milestones: DesignMilestoneState[]
  // Mọi lần duyệt, yêu cầu sửa, cũ trước
  milestoneHistory: MilestoneEvent[]
  createdById: number
  createdByName: string | null
  createdAt: string
}

export interface ProjectBoardColumn {
  stage: PipelineStage
  count: number
  // Tối đa 20 dự án, nằm ở giai đoạn này lâu nhất trước
  projects: ProjectSummary[]
}

export interface ProjectBoard {
  type: ProjectType
  columns: ProjectBoardColumn[]
  cancelledCount: number
}

// Sale phụ trách lấy theo người phụ trách khách nên không gửi lên
export interface ProjectRequest {
  name: string
  // null: tạo mới là thiết kế và thi công, sửa thì giữ nguyên
  type: ProjectType | null
  customerId: number
  // null: lấy chi nhánh của nhóm sale phụ trách (sửa thì giữ nguyên)
  storeId: number | null
  designerId: number | null
  address: string | null
  budget: number | null
  expectedHandoverDate: string | null
  description: string | null
}

export interface ProjectSearchParams {
  q?: string
  stage?: ProjectStage
  type?: ProjectType
  customerId?: number
  storeId?: number
  page: number
  size: number
}
