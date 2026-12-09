// Khớp DTO bên backend (module project)

// Thứ tự làm việc; HANDOVER (bàn giao xong) và CANCELLED là trạng thái cuối
export const PROJECT_STAGES = [
  'SURVEY',
  'DESIGN',
  'QUOTATION',
  'CONTRACT',
  'PRODUCTION',
  'INSTALLATION',
  'HANDOVER',
  'CANCELLED',
] as const
export type ProjectStage = (typeof PROJECT_STAGES)[number]

// Các cột của bảng kéo thả, không gồm hủy
export const PIPELINE_STAGES = PROJECT_STAGES.filter(
  (stage): stage is Exclude<ProjectStage, 'CANCELLED'> => stage !== 'CANCELLED',
)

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
  stage: ProjectStage
  // Lúc vào giai đoạn hiện tại
  stageEnteredAt: string
  budget: number | null
  // "2027-03-15"
  expectedHandoverDate: string | null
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
  createdById: number
  createdByName: string | null
  createdAt: string
}

export interface ProjectBoardColumn {
  stage: Exclude<ProjectStage, 'CANCELLED'>
  count: number
  // Tối đa 20 dự án, nằm ở giai đoạn này lâu nhất trước
  projects: ProjectSummary[]
}

export interface ProjectBoard {
  columns: ProjectBoardColumn[]
  cancelledCount: number
}

// Sale phụ trách lấy theo người phụ trách khách nên không gửi lên
export interface ProjectRequest {
  name: string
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
  customerId?: number
  storeId?: number
  page: number
  size: number
}
