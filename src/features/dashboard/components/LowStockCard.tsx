import { CircleAlert, CircleX, PackageCheck } from 'lucide-react'
import { Link } from 'react-router'
import StatusBadge, { type StatusStyle } from '@/components/common/StatusBadge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { DashboardSummary } from '../types'

const OUT: StatusStyle = { label: 'Hết hàng', tone: 'danger', icon: CircleX }
const low = (available: number): StatusStyle => ({
  label: `Còn ${available}`,
  tone: 'warning',
  icon: CircleAlert,
})

// Hàng sắp hết theo số có thể bán thật ở từng kho; bấm dòng là mở tồn kho đúng mặt hàng đó
export default function LowStockCard({ lowStock }: { lowStock: DashboardSummary['lowStock'] }) {
  const more = lowStock.count - lowStock.items.length

  return (
    <Card>
      <CardHeader>
        <CardTitle>Hàng sắp hết</CardTitle>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link to="/inventory">Xem tồn kho</Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        {lowStock.items.length === 0 ? (
          <p className="text-success flex items-center gap-2 text-sm">
            <PackageCheck className="size-4" aria-hidden />
            Mọi mặt hàng còn trên {lowStock.threshold} cái có thể bán.
          </p>
        ) : (
          <ul className="flex flex-col divide-y">
            {lowStock.items.map((item) => (
              <li key={`${item.warehouseId}-${item.variantId}`}>
                <Link
                  to={`/inventory?q=${encodeURIComponent(item.sku)}&warehouseId=${item.warehouseId}`}
                  className="hover:bg-accent/60 -mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-2.5"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{item.productName}</span>
                    <span className="text-muted-foreground block truncate text-xs">
                      <span className="font-mono">{item.sku}</span> · {item.warehouseName}
                    </span>
                  </span>
                  <StatusBadge style={item.available <= 0 ? OUT : low(item.available)} />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {more > 0 && <p className="text-muted-foreground mt-2 text-xs">Và {more} mặt hàng khác.</p>}
      </CardContent>
    </Card>
  )
}
