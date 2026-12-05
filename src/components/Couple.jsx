// Original side-profile vector figures for the groom and the bride (drawn for this project).
// Both are drawn facing right in a 60 x 130 box. The bride is mirrored so she faces left (towards the groom).
// Limbs sit in groups with fixed class names; DrivingRoad rotates them every frame to make the walk cycle.
const SKIN = '#C99467', SKIN_D = '#B38257', HAIR = '#1f1517'

function Head({ bride = false }) {
  return (
    <g>
      <rect x="28" y="22" width="6" height="9" rx="2" fill={SKIN_D} />
      <ellipse cx="31" cy="15" rx="8.5" ry="10" fill={SKIN} />
      <path d="M38.6 14.2 L41.4 16.8 L38.4 17.8 Z" fill={SKIN} />
      <circle cx="28.2" cy="16.2" r="2" fill={SKIN_D} />
      <circle cx="35.6" cy="12.8" r="1" fill="#2a1a1a" />
      <path d="M33.6 10.6 Q35.6 9.6 37.4 10.8" fill="none" stroke={HAIR} strokeWidth=".8" strokeLinecap="round" />
      <path d="M36 20.4 Q38 21.4 39.6 20.2" fill="none" stroke={bride ? '#B84A5A' : '#7a3b30'} strokeWidth={bride ? 1.2 : .9} strokeLinecap="round" />
      {bride ? (
        <>
          <path d="M22.4 17 Q20.6 4.6 31 4.4 Q40.4 4.6 40 11.4 Q35 7.4 29 9.6 Q25 11.4 25.6 19.4 Z" fill="#2a1c1f" />
          <circle cx="23" cy="10" r="5.2" fill="#2a1c1f" />
          <path d="M25.5 5.6 L28 2.4 L31 4.4 L34 2 L36.6 5" fill="none" stroke="#C9A24B" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="28" cy="2.4" r="1" fill="#F6D77A" /><circle cx="34" cy="2" r="1" fill="#F6D77A" />
        </>
      ) : (
        <path d="M22.3 17.4 Q20.6 4.6 31 4.2 Q40.4 4.4 40.2 11.2 Q35 7.2 29 9.6 Q25 11.4 25.6 19.6 Z" fill={HAIR} />
      )}
    </g>
  )
}

export function Groom() {
  return (
    <svg className="person" viewBox="0 0 60 130" aria-hidden="true">
      <ellipse cx="31" cy="121" rx="17" ry="2.6" fill="rgba(0,0,0,.2)" />
      <g className="rig-body">
        <g className="rig-legB">
          <path d="M26.5 69 H35 L34 111 H27.5 Z" fill="#221e29" />
          <path d="M26.6 110 H34.4 Q40.4 111 42 115.6 V119 H26.6 Z" fill="#120f16" />
        </g>
        <g className="rig-armB">
          <rect x="27.5" y="30" width="8" height="27" rx="4" fill="#2c2833" />
          <circle cx="31.5" cy="59.5" r="4.1" fill={SKIN_D} />
        </g>
        <g className="rig-legF">
          <path d="M26 69 H35.4 L34.4 111 H27 Z" fill="#37323f" />
          <path d="M26.2 110 H34.8 Q41 111 42.6 115.6 V119 H26.2 Z" fill="#1b1720" />
          <path d="M26.2 117 H42.6" stroke="#4a4452" strokeWidth=".8" />
        </g>
        <path d="M21 33 Q22 27 31 26 Q40 27 41 33 L41.6 72 H20.8 Z" fill="#3a3544" />
        <path d="M37.6 29.6 L41 33.6 L41.2 60 L38.4 50 Z" fill="#F6ECD6" />
        <path d="M35.6 28.4 L41.6 30 L41.6 34.2 L36.4 32.8 Z" fill="#7A2E3A" />
        <rect x="21" y="67.4" width="20.4" height="3" fill="#1c1822" />
        <circle cx="37.2" cy="43" r="2.3" fill="#F1CFD3" stroke="#C9A24B" strokeWidth=".7" />
        <circle cx="37.2" cy="43" r=".8" fill="#C9A24B" />
        <g className="rig-armF">
          <rect x="27.5" y="30" width="8" height="27" rx="4" fill="#403a49" />
          <rect x="28" y="53" width="7" height="2.6" fill="#F6ECD6" />
          <circle cx="31.5" cy="59.5" r="4.2" fill={SKIN} />
        </g>
        <Head />
      </g>
    </svg>
  )
}

export function Bride() {
  return (
    <svg className="person" viewBox="0 0 60 130" aria-hidden="true">
      <defs>
        <linearGradient id="gown" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFDF6" /><stop offset="1" stopColor="#EBDDC2" />
        </linearGradient>
      </defs>
      <g transform="translate(60 0) scale(-1 1)">
        <ellipse cx="31" cy="121" rx="22" ry="2.8" fill="rgba(0,0,0,.2)" />
        <g className="rig-body">
          <g className="rig-veil">
            <path d="M25 7 Q8 28 5 80 Q17 90 27 72 Q22 40 30 13 Z" fill="rgba(255,255,255,.62)" stroke="rgba(201,162,75,.7)" strokeWidth=".6" />
          </g>
          <g className="rig-armB">
            <rect x="28" y="30" width="6" height="25" rx="3" fill={SKIN_D} />
          </g>
          <ellipse cx="31" cy="33" rx="8.4" ry="4" fill={SKIN} />
          <g className="rig-skirt">
            <path d="M23.4 51 H38.6 C44 78 53 100 56.4 116.6 Q31 123.4 5.6 116.6 C9 100 18 78 23.4 51 Z" fill="url(#gown)" stroke="rgba(156,122,34,.55)" strokeWidth=".7" />
            <path d="M30.8 56 C31 78 30 98 29.6 118" fill="none" stroke="rgba(156,122,34,.22)" strokeWidth=".7" />
            <path d="M24 70 C20 88 14 102 10 116 M38 70 C42 88 48 102 52 116" fill="none" stroke="rgba(156,122,34,.18)" strokeWidth=".7" />
            <path d="M5.6 116.6 Q12 120.4 18 117.4 Q24 121.6 31 118 Q38 121.6 44 117.4 Q50 120.4 56.4 116.6" fill="none" stroke="#C9A24B" strokeWidth=".9" />
          </g>
          <path d="M23 34 Q31 28.4 39 34 L38.2 53 H23.8 Z" fill="#FFFDF6" stroke="rgba(156,122,34,.55)" strokeWidth=".7" />
          <rect x="23.6" y="50.4" width="14.8" height="2.8" fill="#C9A24B" />
          <circle cx="31" cy="51.8" r="1.5" fill="#F1CFD3" />
          <g className="rig-armF">
            <rect x="28" y="30" width="6" height="25" rx="3" fill={SKIN} />
            <circle cx="31" cy="58" r="3.9" fill={SKIN} />
          </g>
          {/* bouquet held in the other hand */}
          <path d="M31 33 Q40 41 39.4 54" fill="none" stroke={SKIN} strokeWidth="5" strokeLinecap="round" />
          <g>
            <path d="M39.4 56 L36 66" stroke="#6f9a68" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="39.8" cy="54" r="4.6" fill="#B84A5A" />
            <circle cx="43.6" cy="51.6" r="3.8" fill="#F1CFD3" stroke="#C9A24B" strokeWidth=".5" />
            <circle cx="36" cy="51.2" r="3.6" fill="#FFFDF6" stroke="#C9A24B" strokeWidth=".5" />
            <circle cx="40.6" cy="49.4" r="3.4" fill="#F1CFD3" />
            <circle cx="39.8" cy="54" r="1.2" fill="#F6D77A" />
          </g>
          <Head bride />
        </g>
      </g>
    </svg>
  )
}
