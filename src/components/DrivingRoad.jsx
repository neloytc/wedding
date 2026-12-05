import { useEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsapSetup'
import { useSite } from '../lib/SiteContext'

function WeddingCar({ couple }) {
  return <svg className="journey-car-svg" viewBox="0 0 420 190" role="img" aria-label="বর-কনেসহ বিয়ের গাড়ি">
    <defs>
      <linearGradient id="jcarbody" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff"/><stop offset="1" stopColor="#dce3e8"/></linearGradient>
      <linearGradient id="jglass" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#b9d7df"/><stop offset="1" stopColor="#496879"/></linearGradient>
    </defs>
    <path d="M25 125 L42 91 Q49 79 75 75 L126 68 L165 28 Q175 18 193 18 H292 Q311 18 324 35 L355 76 L393 87 Q407 91 408 110 V137 H22 V130Z" fill="url(#jcarbody)" stroke="#8b9298" strokeWidth="3"/>
    <path d="M139 69 L173 31 Q179 26 194 26 H231 V72Z" fill="url(#jglass)" stroke="#8b9298" strokeWidth="2"/>
    <path d="M239 26 H290 Q301 26 310 39 L334 72 H239Z" fill="url(#jglass)" stroke="#8b9298" strokeWidth="2"/>
    <path d="M235 25 V137 M339 73 L350 137" stroke="#92999e" strokeWidth="3"/>
    <path d="M27 119 H408 V139 H25Z" fill="#fff" stroke="#8b9298" strokeWidth="2"/>
    <path d="M27 121 H405" stroke="#c9a24b" strokeWidth="3"/>
    <path d="M36 96 Q80 84 124 89" stroke="#fff" strokeWidth="4" fill="none" opacity=".9"/>
    <rect x="382" y="99" width="20" height="11" rx="4" fill="#f6d77a"/><rect x="25" y="103" width="13" height="12" rx="3" fill="#e9a4a9"/>
    {/* groom in grey suit */}
    <g>
      <path d="M177 72 Q180 57 197 56 Q216 57 220 73 L220 83 H176Z" fill="#68717d"/>
      <path d="M190 57 L199 70 L207 57 L211 82 H187Z" fill="#f5f2ec"/><path d="M197 62 L202 62 L201 77 L198 77Z" fill="#7a2e3a"/>
      <ellipse cx="199" cy="43" rx="13" ry="15" fill="#c9916b"/><path d="M186 43 Q184 25 200 26 Q215 27 212 43 Q205 34 192 38Z" fill="#292126"/>
    </g>
    {/* bride in white gown */}
    <g>
      <path d="M258 72 Q260 57 278 56 Q297 57 300 73 L300 83 H257Z" fill="#fff" stroke="#d8c9b5" strokeWidth="1"/>
      <path d="M261 70 Q279 64 297 72 L313 94 Q279 102 246 94Z" fill="#fffdf8" stroke="#d8c9b5" strokeWidth="1.5"/>
      <ellipse cx="279" cy="43" rx="13" ry="15" fill="#c9916b"/><path d="M266 43 Q264 24 280 25 Q295 26 292 43 Q285 32 272 38Z" fill="#2a1c1f"/>
      <path d="M267 32 Q246 47 247 78" stroke="#fff" strokeWidth="5" fill="none" opacity=".85"/>
      <circle cx="291" cy="56" r="3" fill="#c9a24b"/>
    </g>
    <path d="M18 137 H410" stroke="#6d7479" strokeWidth="5" strokeLinecap="round"/>
    {[95,337].map(x=><g key={x} className="journey-wheel"><circle cx={x} cy="139" r="27" fill="#26313a"/><circle cx={x} cy="139" r="15" fill="#c5cbd0"/><circle cx={x} cy="139" r="6" fill="#7b858c"/></g>)}
    <path d="M145 18 Q155 4 170 15" stroke="#c9a24b" strokeWidth="3" fill="none"/><path d="M152 15 Q145 1 136 8" stroke="#c9a24b" strokeWidth="2" fill="none"/>
    <text x="210" y="15" fontSize="9" textAnchor="middle" fill="#7a2e3a">{couple[0]?.name} ♥ {couple[1]?.name}</text>
  </svg>
}

export default function DrivingRoad({ onReady, onFinale }) {
  const { couple } = useSite()
  const root = useRef(null)
  const callbacks = useRef({ onReady, onFinale })
  callbacks.current = { onReady, onFinale }
  const [scene, setScene] = useState(0)
  useEffect(() => {
    const sections = [...document.querySelectorAll('.hero, main section, footer')]
    const io = new IntersectionObserver(entries => {
      const visible = entries.filter(e => e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0]
      if (visible) setScene(Math.max(0, sections.indexOf(visible.target)))
    }, { threshold: [0.2,0.45,0.7] })
    sections.forEach(s=>io.observe(s))
    return ()=>io.disconnect()
  }, [])
  useEffect(() => {
    const el = root.current
    if (!el) return
    const car = el.querySelector('.journey-car')
    const wheels = el.querySelectorAll('.journey-wheel')
    const tl = gsap.timeline({ onComplete: () => callbacks.current.onReady?.() })
    gsap.set(car,{x:'-115%',opacity:0})
    tl.to(el,{opacity:1,duration:.6}).to(car,{x:'0%',opacity:1,duration:2.6,ease:'power2.out'},.2)
    wheels.forEach(w=>gsap.to(w,{rotation:360,transformOrigin:'center',duration:1.1,repeat:-1,ease:'none'}))
    return ()=>tl.kill()
  }, [])
  useEffect(()=>{ const all=[...document.querySelectorAll('.hero, main section, footer')]; if(scene===all.length-1) callbacks.current.onFinale?.() },[scene])
  const scenery = ['meadow','hills','sea','waterfall','garden'][scene % 5]
  return <div className={`journey-world scene-${scenery}`} ref={root} aria-hidden="true">
    <div className="journey-sky"><span className="journey-sun"/><i className="bird bird-a">⌁</i><i className="bird bird-b">⌁</i><i className="bird bird-c">⌁</i>
      <div className="journey-mountains"/><div className="journey-hills"/><div className="journey-water"/><div className="journey-trees">🌳　🌲　🌴　🌳　🌲</div>
    </div>
    <div className="journey-road"><div className="journey-road-lines"/></div>
    <div className="journey-car"><WeddingCar couple={couple}/></div>
    <div className="traffic traffic-rickshaw"><span>🛺</span></div><div className="traffic traffic-other"><span>🚙</span></div>
  </div>
}
