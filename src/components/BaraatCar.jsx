// Original SVG wedding car (drawn for this project). Wheels are separate groups so GSAP can spin them.
import { useSite } from '../lib/SiteContext'
const flowers = [[128,40,6,0],[148,37,7,1],[168,37,6,2],[188,37,7,0],[208,38,6,1],[226,43,7,2],[246,56,6,0],[266,67,7,1],[290,75,6,2],[314,79,7,0],[336,86,6,1]]
const fill = ['#F1CFD3', '#C9A24B', '#B84A5A']
export default function BaraatCar({ flip = false }) {
  const { couple } = useSite()
  return (
    <svg className="car-svg" viewBox="0 0 360 150" role="img" aria-label="ফুলে সাজানো বিয়ের গাড়ি">
      <g transform={flip ? 'translate(360 0) scale(-1 1)' : undefined}>
        <g className="ribbons">
          <path className="rib r1" d="M18 84 C-4 80 -10 96 -26 90" fill="none" stroke="#B84A5A" strokeWidth="4" strokeLinecap="round" />
          <path className="rib r2" d="M18 90 C0 92 -8 108 -22 104" fill="none" stroke="#C9A24B" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g className="car-body">
          <path d="M12 114 V90 Q12 80 24 78 L70 74 L104 46 Q110 41 120 41 H222 Q232 41 240 47 L274 74 L330 80 Q348 82 348 98 V114 Z" fill="#FBF6EA" stroke="#9C7A22" strokeWidth="2" strokeLinejoin="round" />
          <rect x="12" y="98" width="336" height="8" fill="#7A2E3A" opacity=".9" />
          <path d="M112 52 L124 47 H172 V74 H98 Z" fill="#CFE3DD" stroke="#9C7A22" strokeWidth="1.5" />
          <path d="M180 47 H224 Q230 48 234 53 L256 74 H180 Z" fill="#CFE3DD" stroke="#9C7A22" strokeWidth="1.5" />
          <path d="M176 47 V96" stroke="#9C7A22" strokeWidth="1.5" />
          <circle cx="343" cy="92" r="5" fill="#F6D77A" stroke="#9C7A22" /><rect x="12" y="88" width="7" height="8" rx="2" fill="#B84A5A" />
          <path d="M290 80 Q300 92 312 82 Q324 92 332 84" fill="none" stroke="#B84A5A" strokeWidth="5" strokeLinecap="round" />
          {flowers.map(([x, y, r, c], i) => (
            <g key={i}><ellipse cx={x - 6} cy={y + 4} rx="6" ry="3" fill="#9CAF88" transform={`rotate(-25 ${x - 6} ${y + 4})`} /><circle cx={x} cy={y} r={r} fill={fill[c]} stroke="#9C7A22" strokeWidth=".8" /><circle cx={x} cy={y} r="2" fill="#F6D77A" /></g>
          ))}
        </g>
        {[88, 270].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="112" r="29" fill="#3B2A2A" />
            <g className="wheel" data-cx={cx}>
              <circle cx={cx} cy="112" r="24" fill="#2B2020" stroke="#555" strokeWidth="2" />
              <circle cx={cx} cy="112" r="15" fill="#C9A24B" />
              {[0, 60, 120].map((a) => <line key={a} x1={cx - 15} y1="112" x2={cx + 15} y2="112" stroke="#7A5C14" strokeWidth="3" transform={`rotate(${a} ${cx} 112)`} />)}
              <circle cx={cx} cy="112" r="4" fill="#3B2A2A" />
            </g>
          </g>
        ))}
      </g>
      <g><rect x="140" y="20" width="80" height="19" rx="4" fill="#7A2E3A" stroke="#C9A24B" /><text x="180" y="34" textAnchor="middle" fontSize="11" fill="#FBF6EA">{couple[0].name} ও {couple[1].name}</text><path d="M152 39 V42 M208 39 V42" stroke="#9C7A22" strokeWidth="2" /></g>
    </svg>
  )
}
