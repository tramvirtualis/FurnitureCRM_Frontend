import { Button } from '@/components/ui/button'

type Props = { message?: string; onRetry?: () => void }

export default function ErrorState({ message = 'Không tải được dữ liệu.', onRetry }: Props) {
  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-3 py-10 text-center">
      <p className="text-destructive text-sm">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry}>
          Thử lại
        </Button>
      )}
    </div>
  )
}
