import { Link } from 'react-router'
import InitialsAvatar from '@/components/common/InitialsAvatar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatCompactVND, formatDateTime } from '@/lib/format'
import type { ProjectSummary } from '../types'
import ProjectStageBadge from './ProjectStageBadge'

export default function ProjectTable({ projects }: { projects: ProjectSummary[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Dự án</TableHead>
          <TableHead>Khách hàng</TableHead>
          <TableHead>Phụ trách</TableHead>
          <TableHead>Chi nhánh</TableHead>
          <TableHead>Giai đoạn</TableHead>
          <TableHead className="text-right">Ngân sách</TableHead>
          <TableHead className="text-right">Bàn giao dự kiến</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {projects.map((project) => (
          <TableRow key={project.id}>
            <TableCell>
              <Link
                to={`/projects/${project.id}`}
                className="text-primary font-mono text-xs font-semibold hover:underline"
              >
                {project.code}
              </Link>
              <div className="font-medium">{project.name}</div>
              {project.type === 'DESIGN_ONLY' && (
                <div className="text-muted-foreground text-xs">Chỉ thiết kế</div>
              )}
            </TableCell>
            <TableCell>
              {project.customerName ?? <span className="text-muted-foreground">Khách đã xóa</span>}
            </TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                {project.ownerName && <InitialsAvatar name={project.ownerName} />}
                <div className="text-sm leading-tight">
                  <div>{project.ownerName}</div>
                  {project.designerName && (
                    <div className="text-muted-foreground text-xs">TK: {project.designerName}</div>
                  )}
                </div>
              </div>
            </TableCell>
            <TableCell className="text-muted-foreground">{project.storeName}</TableCell>
            <TableCell>
              <ProjectStageBadge stage={project.stage} />
            </TableCell>
            <TableCell className="text-right">
              {project.budget === null ? '' : formatCompactVND(project.budget)}
            </TableCell>
            <TableCell className="text-muted-foreground text-right">
              {formatDateTime(project.expectedHandoverDate, 'DD/MM/YYYY')}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
