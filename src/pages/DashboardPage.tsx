import EmptyState from '@/components/common/EmptyState'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const SECTIONS = [
  { title: 'Bán lẻ', description: 'Đơn hàng showroom và online' },
  { title: 'Dự án trọn gói', description: 'Khảo sát, thiết kế, báo giá, thi công' },
  { title: 'Khách hàng', description: 'Hồ sơ và điểm tích lũy' },
]

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Tổng quan</h1>
        <p className="text-muted-foreground text-sm">Số liệu sẽ hiển thị khi nối API báo cáo.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <Card key={s.title}>
            <CardHeader>
              <CardTitle>{s.title}</CardTitle>
              <CardDescription>{s.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <EmptyState title="Chưa có dữ liệu" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
