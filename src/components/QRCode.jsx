import QR from 'qrcode'

// Draws a QR code as plain SVG squares — no canvas, so it also appears in the pre-rendered HTML and prints sharply.
export default function QRCode({ value, size = 240, title = 'QR code', fg = '#0E1424' }) {
  const { modules } = QR.create(value, { errorCorrectionLevel: 'M' })
  const n = modules.size, q = 4, total = n + q * 2
  let d = ''
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (modules.get(y, x)) d += `M${x + q} ${y + q}h1v1h-1z`
  return (
    <svg viewBox={`0 0 ${total} ${total}`} width={size} height={size} role="img" aria-label={title} shapeRendering="crispEdges">
      <rect width={total} height={total} fill="#fff" />
      <path d={d} fill={fg} />
    </svg>
  )
}
