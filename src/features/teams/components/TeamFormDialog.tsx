import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import FormField from '@/components/common/FormField'
import OptionSelect from '@/components/common/OptionSelect'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { useManagerOptions } from '@/features/users/hooks'
import { applyServerErrors } from '@/lib/formErrors'
import { useCreateTeam, useUpdateTeam } from '../hooks'
import { teamFormSchema, toTeamForm, toTeamRequest, type TeamFormValues } from '../schemas'
import type { Team } from '../types'

const FIELDS = ['name', 'managerId'] as const
const ERRORS = {
  TEAM_NAME_EXISTS: { field: 'name', message: 'Đã có nhóm trùng tên.' },
  INVALID_MANAGER: {
    field: 'managerId',
    message: 'Trưởng nhóm phải là Trưởng phòng đang hoạt động.',
  },
} as const

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  // Có nhóm là sửa, không có là thêm mới
  team?: Team
}

export default function TeamFormDialog({ open, onOpenChange, team }: Props) {
  const createMutation = useCreateTeam()
  const updateMutation = useUpdateTeam(team?.id ?? 0)
  const mutation = team ? updateMutation : createMutation
  const { data: managers = [] } = useManagerOptions(open)

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<TeamFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(teamFormSchema),
    defaultValues: toTeamForm(team),
  })

  useEffect(() => {
    if (open) reset(toTeamForm(team))
  }, [open, team, reset])

  // Trưởng nhóm hiện tại có thể không còn trong danh sách (đã khóa, đổi vai trò) nhưng vẫn cần hiện tên
  const managerOptions = managers.map((m) => ({ value: String(m.id), label: m.fullName }))
  if (team?.managerId && !managers.some((m) => m.id === team.managerId)) {
    managerOptions.unshift({
      value: String(team.managerId),
      label: team.managerName ?? `#${team.managerId}`,
    })
  }

  const onSubmit = (values: TeamFormValues) =>
    mutation.mutate(toTeamRequest(values), {
      onSuccess: () => onOpenChange(false),
      onError: (error) => applyServerErrors(error, setError, FIELDS, ERRORS),
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{team ? 'Sửa nhóm' : 'Thêm nhóm'}</DialogTitle>
          <DialogDescription>
            Trưởng nhóm thấy khách và dự án của mọi thành viên trong nhóm.
          </DialogDescription>
        </DialogHeader>

        <form
          id="team-form"
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
          noValidate
        >
          <FormField id="team-name" label="Tên nhóm" required error={errors.name?.message}>
            <Input id="team-name" aria-invalid={!!errors.name} {...register('name')} />
          </FormField>
          <FormField id="team-manager" label="Trưởng nhóm" error={errors.managerId?.message}>
            <Controller
              control={control}
              name="managerId"
              render={({ field }) => (
                <OptionSelect
                  id="team-manager"
                  value={field.value}
                  onChange={field.onChange}
                  options={managerOptions}
                  emptyLabel="Chưa có trưởng nhóm"
                />
              )}
            />
          </FormField>
          {errors.root && (
            <p role="alert" className="text-destructive text-sm">
              {errors.root.message}
            </p>
          )}
        </form>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={mutation.isPending}
          >
            Hủy
          </Button>
          <Button type="submit" form="team-form" disabled={mutation.isPending}>
            {mutation.isPending ? 'Đang lưu...' : team ? 'Lưu thay đổi' : 'Thêm nhóm'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
