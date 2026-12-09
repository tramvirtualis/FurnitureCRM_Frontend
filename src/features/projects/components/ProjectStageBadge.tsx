import {
  Ban,
  ClipboardCheck,
  Factory,
  FileText,
  FolderCheck,
  Handshake,
  KeyRound,
  PencilRuler,
  Ruler,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import StatusBadge, { type StatusStyle } from '@/components/common/StatusBadge'
import { PROJECT_STAGE_LABELS } from '../labels'
import type { ProjectStage } from '../types'

// Icon vẽ đúng việc của từng giai đoạn; dùng cả ở nhãn, cột bảng kéo thả và dòng tiến trình
export const PROJECT_STAGE_ICONS: Record<ProjectStage, LucideIcon> = {
  SURVEY: Ruler,
  DESIGN: PencilRuler,
  DESIGN_DELIVERED: FolderCheck,
  QUOTATION: FileText,
  CONTRACT: Handshake,
  PRODUCTION: Factory,
  INSTALLATION: Wrench,
  ACCEPTANCE: ClipboardCheck,
  HANDOVER: KeyRound,
  CANCELLED: Ban,
}

// Các bước đang chạy cùng một sắc thái, phân biệt bằng icon; bàn giao (thiết kế hoặc thi công) là xong, hủy là xám
const styleOf = (stage: ProjectStage): StatusStyle => ({
  label: PROJECT_STAGE_LABELS[stage],
  tone:
    stage === 'HANDOVER' || stage === 'DESIGN_DELIVERED'
      ? 'success'
      : stage === 'CANCELLED'
        ? 'muted'
        : 'info',
  icon: PROJECT_STAGE_ICONS[stage],
})

export default function ProjectStageBadge({ stage }: { stage: ProjectStage }) {
  return <StatusBadge style={styleOf(stage)} />
}
