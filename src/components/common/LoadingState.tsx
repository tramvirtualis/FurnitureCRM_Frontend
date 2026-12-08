type Props = { label?: string }

export default function LoadingState({ label = 'Đang tải...' }: Props) {
  return (
    <div
      role="status"
      className="text-muted-foreground flex items-center justify-center gap-2 py-10 text-sm"
    >
      <span className="border-primary/25 border-t-primary size-4 animate-spin rounded-full border-2" />
      {label}
    </div>
  )
}
