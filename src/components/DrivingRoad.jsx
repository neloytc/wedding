import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsapSetup'
import BaraatCar from './BaraatCar'
import { Groom, Bride } from './Couple'

/*
  One fixed road at the bottom of the screen.

  1. Start  - the groom walks in from the left, the car door opens, he gets in, the door closes,
              the engine starts (puffs of exhaust). 4 seconds after the page opens the car is ready
              (onReady) and the page begins to scroll by itself.
  2. Drive  - the car moves forward as the page scrolls, wheels spin, lane + hedge slide past.
  3. Finish - at the very end the car stops. The gate on the right swings open and the bride walks out,
              the groom steps out of the car and walks to her; they hold hands and hearts rise (onFinale).
              Scrolling back up plays it in reverse.
*/
const INTRO_SECONDS = 4
const DOOR_X = 220          // x of the car door, in car-svg units (viewBox is 360 wide)
const HAND = 55.8           // x of a raised hand, in person-svg units (viewBox is 60 wide)
const HEARTS = 7

function Gate() {
  return (
    <svg className="drive-gate" viewBox="0 0 120 170" aria-hidden="true">
      <path d="M14 170 V70 Q14 14 60 14 Q106 14 106 70 V170" fill="none" stroke="#9C7A22" strokeWidth="9" />
      <path d="M14 170 V70 Q14 14 60 14 Q106 14 106 70 V170" fill="none" stroke="#FBF6EA" strokeWidth="4" />
      <g className="gate-l">
        <path d="M14 170 V70 Q14 20 60 20 V170 Z" fill="#FBF6EA" stroke="#9C7A22" strokeWidth="2" strokeLinejoin="round" />
        <path d="M30 170 V66 M46 170 V34" stroke="#C9A24B" strokeWidth="1.4" />
        <circle cx="52" cy="104" r="3" fill="#C9A24B" />
      </g>
      <g className="gate-r">
        <path d="M106 170 V70 Q106 20 60 20 V170 Z" fill="#FBF6EA" stroke="#9C7A22" strokeWidth="2" strokeLinejoin="round" />
        <path d="M90 170 V66 M74 170 V34" stroke="#C9A24B" strokeWidth="1.4" />
        <circle cx="68" cy="104" r="3" fill="#C9A24B" />
      </g>
      {[[22, 50], [30, 28], [46, 17], [60, 13], [74, 17], [90, 28], [98, 50], [16, 80], [104, 80]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" fill={['#F1CFD3', '#B84A5A', '#C9A24B'][i % 3]} stroke="#9C7A22" strokeWidth=".8" />
      ))}
    </svg>
  )
}

const Heart = () => (
  <svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21 C-4 10 3 -1 12 6 C21 -1 28 10 12 21 Z" fill="#D9486B" stroke="#7A2E3A" strokeWidth="1" /></svg>
)

const rot = (el, deg, cx, cy) => el && el.setAttribute('transform', `rotate(${deg.toFixed(2)} ${cx} ${cy})`)
const hinge = (el, hx, o, k) => el && el.setAttribute('transform', `translate(${hx} 0) scale(${(1 - k * o).toFixed(3)} 1) translate(${-hx} 0)`)
const rigOf = (root) => ({
  body: root.querySelector('.rig-body'), legF: root.querySelector('.rig-legF'), legB: root.querySelector('.rig-legB'),
  armF: root.querySelector('.rig-armF'), armB: root.querySelector('.rig-armB'),
  skirt: root.querySelector('.rig-skirt'), veil: root.querySelector('.rig-veil'),
})

export default function DrivingRoad({ onReady, onFinale }) {
  const root = useRef(null)
  const cb = useRef({ onReady, onFinale })
  cb.current = { onReady, onFinale }

  useLayoutEffect(() => {
    const el = root.current
    const $ = (s) => el.querySelector(s)
    const car = $('.drive-car'), body = $('.car-body'), lane = $('.drive-lane'), hedge = $('.drive-hedge')
    const gateEl = $('.drive-gate'), groomEl = $('.drive-groom'), brideEl = $('.drive-bride')
    const door = $('.car-door'), bust = $('.car-bust'), gateL = $('.gate-l'), gateR = $('.gate-r')
    const puffs = [...el.querySelectorAll('.puff')], hearts = [...el.querySelectorAll('.heart')]
    const wheels = [...el.querySelectorAll('.wheel')]
    const gR = rigOf(groomEl), bR = rigOf(brideEl)
    wheels.forEach((w) => gsap.set(w, { svgOrigin: `${w.dataset.cx} 112` }))
    gsap.set(body, { svgOrigin: '180 112' })
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // animated numbers - tweened by the timelines, painted onto the SVG every frame
    const S = { drive: false, door: 0, bust: 0, gate: 0, shake: 0,
      g: { amt: 0, raise: 0, ph: 0 }, b: { amt: 0, raise: 0, ph: 0 } }

    const measure = () => {
      const vw = window.innerWidth
      const carW = car.offsetWidth, pw = groomEl.offsetWidth, s = pw / 60
      const pad = Math.min(24, vw * .04)
      const gr = gateEl.getBoundingClientRect()
      const startX = pad + pw * 1.9
      const carMax = Math.max(startX + 24, gr.left - (112 * s + 12) - carW)
      return { vw, carW, pw, s, pad, startX, carMax, gateCenter: gr.left + gr.width / 2 }
    }
    let M = measure()

    const paint = () => {
      hinge(door, 258, S.door, .74)
      hinge(gateL, 14, S.gate, .86); hinge(gateR, 106, S.gate, .86)
      if (bust) bust.style.opacity = S.bust
      ;[[gR, S.g, false], [bR, S.b, true]].forEach(([r, p, bride]) => {
        const a = p.amt, sw = Math.sin(p.ph)
        r.body && r.body.setAttribute('transform', `translate(0 ${(-Math.abs(sw) * 1.5 * a).toFixed(2)})`)
        rot(r.legF, sw * 22 * a, 30, 70); rot(r.legB, -sw * 22 * a, 30, 70)
        rot(r.armF, -sw * (bride ? 12 : 20) * a + p.raise, bride ? 31 : 31.5, 32)
        rot(r.armB, sw * 20 * a, 31.5, 32)
        rot(r.skirt, sw * 2.6 * a, 31, 52)
        rot(r.veil, -sw * 4 * a - 1.5 * a, 28, 10)
      })
    }

    // ---------------- 1. intro: groom boards the car ----------------
    const carX0 = M.startX
    const groomDoorLeft = (m, carX) => carX + (DOOR_X / 360) * m.carW - 31 * m.s
    gsap.set(groomEl, { x: -M.pw * 1.4, opacity: 0, transformOrigin: '50% 100%' })
    gsap.set(brideEl, { x: M.gateCenter - 30 * M.s, opacity: 0 })
    gsap.set(car, { x: carX0 })
    gsap.set(el, { y: 90, opacity: 0 })
    gsap.set(hearts, { opacity: 0 })

    let intro, fin, atEnd = false
    if (reduce) {
      gsap.set(el, { y: 0, opacity: 1 }); S.bust = 1; S.drive = true
    } else {
      const boardX = groomDoorLeft(M, carX0)
      intro = gsap.timeline()
      intro
        .to(el, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out' }, .1)
        .set(groomEl, { opacity: 1 }, .35)
        .to(S.g, { amt: 1, duration: .25 }, .35)
        .to(groomEl, { x: boardX, duration: 1.75, ease: 'power1.inOut' }, .35)
        .to(S.g, { amt: 0, duration: .3 }, 1.9)
        .to(S, { door: 1, duration: .7, ease: 'power2.out' }, 2.1)                    // door swings open
        .to(groomEl, { x: boardX + 7 * M.s, scale: .9, duration: .5, ease: 'power1.inOut' }, 2.55)
        .to(groomEl, { opacity: 0, duration: .22 }, 2.85)                              // steps in...
        .to(S, { bust: 1, duration: .25 }, 2.85)                                       // ...and sits down
        .to(S, { door: 0, duration: .55, ease: 'power2.inOut' }, 3.15)                 // door closes
        .to(S, { shake: 1, duration: .15 }, 3.6)                                       // engine starts
        .to(S, { shake: .35, duration: .4 }, 3.75)
        .fromTo(puffs, { x: 0, y: 0, scale: .3, opacity: .6 },
          { x: (i) => -26 - i * 12, y: (i) => -8 - i * 7, scale: 1.5, opacity: 0, duration: .8, ease: 'power1.out', stagger: .14 }, 3.55)
        .to(S, { shake: 0, duration: .3 }, INTRO_SECONDS - .1)
        .call(() => { S.drive = true; cb.current.onReady && cb.current.onReady() }, null, INTRO_SECONDS)   // ready exactly 4s after the page opens
    }

    // ---------------- 3. finale: bride from the gate, groom from the car ----------------
    const buildFinale = () => {
      const m = M
      const gStart = groomDoorLeft(m, m.carMax)
      const gEnd = m.carMax + m.carW - 10 * m.s
      const bStart = m.gateCenter - 30 * m.s
      const bEnd = gEnd + 53 * m.s
      const hx = gEnd + HAND * m.s, hy = 29 + (120 - 45) * m.s
      const t = gsap.timeline({ paused: true })
      t.to(S, { gate: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
        .set(brideEl, { x: bStart }, 0)
        .to(brideEl, { opacity: 1, duration: .35 }, .55)
        .to(S.b, { amt: 1, duration: .25 }, .75)
        .to(brideEl, { x: bEnd, duration: 1.5, ease: 'power1.inOut' }, .75)
        .to(S.b, { amt: 0, duration: .3 }, 2.0)
        // groom: door opens, he steps out, door closes, he walks to her
        .to(S, { door: 1, duration: .6, ease: 'power2.out' }, .3)
        .set(groomEl, { x: gStart, scale: .9 }, .9)
        .to(S, { bust: 0, duration: .22 }, .9)
        .to(groomEl, { opacity: 1, duration: .25 }, .9)
        .to(groomEl, { scale: 1, duration: .4 }, .9)
        .to(S.g, { amt: 1, duration: .25 }, 1.15)
        .to(groomEl, { x: gEnd, duration: 1.45, ease: 'power1.inOut' }, 1.15)
        .to(S, { door: 0, duration: .55, ease: 'power2.inOut' }, 1.5)
        .to(S.g, { amt: 0, duration: .3 }, 2.3)
        // hold hands
        .to(S.g, { raise: -62, duration: .7, ease: 'power2.inOut' }, 2.65)
        .to(S.b, { raise: -62, duration: .7, ease: 'power2.inOut' }, 2.65)
        .call(() => { cb.current.onFinale && cb.current.onFinale() }, null, 3.35)
      hearts.forEach((h, i) => {
        const at = 3.35 + i * .14, dx = (i - (HEARTS - 1) / 2) * 9 * m.s + (i % 2 ? 6 : -6)
        t.fromTo(h, { x: hx - 7, y: -hy, scale: 0, opacity: 0 }, { x: hx - 7 + dx, y: -hy - 30 * m.s - i * 5, scale: .7 + (i % 3) * .25, opacity: 1, duration: .6, ease: 'back.out(2)' }, at)
         .to(h, { y: `-=${34 + (i % 3) * 10}`, opacity: 0, duration: .9, ease: 'power1.in' }, at + .6)
      })
      return t
    }
    fin = buildFinale()

    const onResize = () => {
      const was = fin.progress()
      fin.progress(0).kill()
      M = measure()
      fin = buildFinale()
      if (was > 0) fin.progress(was)
      if (was === 0) gsap.set(brideEl, { x: M.gateCenter - 30 * M.s })
    }
    let rz = 0
    const onResizeSoon = () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(onResize) }
    window.addEventListener('resize', onResizeSoon)

    // ---------------- 2. driving, driven by the scroll position ----------------
    let cur = window.scrollY, last = cur, vel = 0, travel = 0, carX = carX0
    const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const render = (time, dtMs) => {
      const dt = Math.min(.05, (dtMs || 16) / 1000)
      const target = window.scrollY
      cur += (target - cur) * (1 - Math.exp(-dt * 7))      // frame-rate independent smoothing
      if (Math.abs(target - cur) < .05) cur = target
      const d = cur - last
      vel += (d - vel) * .2; last = cur

      const p = Math.min(1, Math.max(0, cur / maxScroll()))
      if (S.drive) {
        travel += d
        const tx = M.startX + p * Math.max(0, M.carMax - M.startX)
        carX += (tx - carX) * (1 - Math.exp(-dt * 5))
        if (Math.abs(tx - carX) < .25) carX = tx
        gsap.set(car, { x: carX })
      }
      const r = 24 * (M.carW / 360)                          // wheel radius in px
      const deg = (travel / r) * (180 / Math.PI)
      wheels.forEach((w) => gsap.set(w, { rotation: deg }))
      const speed = Math.min(1, Math.abs(vel) / 14)
      gsap.set(body, { y: Math.sin(travel * .09) * 1.4 * speed + Math.sin(time * 58) * S.shake * 1.1, rotation: Math.max(-1.6, Math.min(1.6, vel * .08)) })
      lane.style.backgroundPositionX = `${-travel}px`
      hedge.style.backgroundPositionX = `${-travel * .45}px`

      S.g.ph += dt * 9 * Math.min(1, S.g.amt * 3)
      S.b.ph += dt * 9 * Math.min(1, S.b.amt * 3)
      paint()

      // arrived? -> finale; scrolled back up? -> play it backwards
      const arrived = S.drive && p > .992 && Math.abs(carX - M.carMax) < 3
      if (!atEnd && arrived) { atEnd = true; reduce ? fin.progress(1) : fin.play() }
      else if (atEnd && (p < .95 || !S.drive)) { atEnd = false; reduce ? fin.progress(0) : fin.reverse() }
    }
    gsap.ticker.add(render)
    paint()
    return () => {
      gsap.ticker.remove(render); window.removeEventListener('resize', onResizeSoon); cancelAnimationFrame(rz)
      intro && intro.kill(); fin && fin.kill()
    }
  }, [])

  return (
    <div className="drive" ref={root} aria-hidden="true">
      <div className="drive-hedge" />
      <Gate />
      <div className="drive-car">
        <BaraatCar />
        {[0, 1, 2].map((i) => <i key={i} className="puff" />)}
      </div>
      <div className="drive-ground"><div className="drive-lane" /></div>
      <div className="drive-person drive-bride"><Bride /></div>
      <div className="drive-person drive-groom"><Groom /></div>
      <div className="drive-hearts">{Array.from({ length: HEARTS }, (_, i) => <span key={i} className="heart"><Heart /></span>)}</div>
    </div>
  )
}
