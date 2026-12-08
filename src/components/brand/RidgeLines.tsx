import { cn } from '@/lib/utils'

const WIDTH = 480
const HEIGHT = 160
const STEP = 8

// Từ lớp xa (sáng) tới lớp gần (đậm), như các dãy núi chồng lên nhau
const LAYERS = [
  { color: 'var(--illustration-1)', base: 70, amplitude: 46, seed: 3 },
  { color: 'var(--illustration-2)', base: 88, amplitude: 40, seed: 11 },
  { color: 'var(--illustration-3)', base: 104, amplitude: 34, seed: 19 },
  { color: 'var(--illustration-4)', base: 120, amplitude: 28, seed: 29 },
  { color: 'var(--illustration-5)', base: 136, amplitude: 20, seed: 41 },
]

// Sườn núi lởm chởm nhưng cố định: tính từ hàm sin và nhiễu theo seed, không dùng Math.random
function ridgePath(base: number, amplitude: number, seed: number) {
  const points: string[] = []
  for (let x = 0; x <= WIDTH; x += STEP) {
    const swell = 0.55 * Math.sin(x / 70 + seed) + 0.3 * Math.sin(x / 23 + seed * 1.7)
    const jag = (((x * seed * 9301 + 49297) % 233280) / 233280 - 0.5) * 0.35
    const y = base - amplitude * (0.5 + 0.5 * (swell + jag))
    points.push(`${x},${y.toFixed(1)}`)
  }
  return `M0,${HEIGHT} L${points.join(' L')} L${WIDTH},${HEIGHT} Z`
}

const PATHS = LAYERS.map((layer) => ({
  color: layer.color,
  d: ridgePath(layer.base, layer.amplitude, layer.seed),
}))

// Họa tiết trang trí theo màu minh họa của theme đang chọn; kéo giãn theo khung chứa
export default function RidgeLines({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      className={cn('pointer-events-none block', className)}
    >
      {PATHS.map((path) => (
        <path key={path.color} d={path.d} fill={path.color} fillOpacity={0.85} />
      ))}
    </svg>
  )
}
