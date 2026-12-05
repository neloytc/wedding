// Simple SVG flower corner. Phase 3 replaces/extends it with animated petals.
export function Flower({ size = 90, className = '' }) {
  const petals = [0, 60, 120, 180, 240, 300]
  return (
    <svg className={className} width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true">
      {petals.map((r) => <ellipse key={r} rx="9" ry="22" cy="-20" transform={`rotate(${r})`} fill="var(--pink)" stroke="var(--gold)" strokeWidth="0.8" />)}
      <circle r="8" fill="var(--gold-soft)" />
    </svg>
  )
}
export function Corner({ pos }) {
  return (
    <div className={`corner corner-${pos}`} aria-hidden="true">
      <Flower size={96} /><Flower size={56} className="c2" /><Flower size={40} className="c3" />
    </div>
  )
}
export function Divider() {
  return <div className="divider" aria-hidden="true"><span /><Flower size={26} /><span /></div>
}
