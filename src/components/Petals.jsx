import { useMemo } from 'react'
export default function Petals({ count = 12 }) {
  const items = useMemo(() => Array.from({ length: count }, (_, i) => ({
    left: (i * 37 + 11) % 100, delay: -((i * 1.9) % 10), dur: 9 + ((i * 3) % 7),
    size: 10 + ((i * 5) % 10), drift: ((i * 13) % 70) - 35, hue: i % 3,
  })), [count])
  return (
    <div className="petals" aria-hidden="true">
      {items.map((p, i) => (
        <span key={i} className={`petal h${p.hue}`} style={{ left: p.left + '%', width: p.size, height: p.size, animationDelay: p.delay + 's', animationDuration: p.dur + 's', '--drift': p.drift + 'px' }} />
      ))}
    </div>
  )
}
