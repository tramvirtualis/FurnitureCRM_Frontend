import { z } from 'zod'
import type { Team, TeamRequest } from './types'

// Id giữ dạng chuỗi cho ô chọn; managerId '' là chưa có trưởng nhóm
export const teamFormSchema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên nhóm').max(150, 'Tối đa 150 ký tự'),
  managerId: z.string(),
  storeId: z.string().min(1, 'Vui lòng chọn chi nhánh'),
})

export type TeamFormValues = z.infer<typeof teamFormSchema>

export const toTeamForm = (team?: Team): TeamFormValues => ({
  name: team?.name ?? '',
  managerId: team?.managerId ? String(team.managerId) : '',
  storeId: team ? String(team.storeId) : '',
})

export const toTeamRequest = (values: TeamFormValues): TeamRequest => ({
  name: values.name,
  managerId: values.managerId ? Number(values.managerId) : null,
  storeId: Number(values.storeId),
})
