import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

// Flowers and petals drifting down over the page (canvas, pointer-events: none).
// `active` switches the gentle shower on; ref.burst() sends a bigger shower (used when the couple hold hands).
const TONES = [['#F8DDE0', '#E2A9B3'], ['#F1CFD3', '#D98A99'], ['#E9C86E', '#B98B2B'], ['#D9788A', '#A83A50'], ['#FBF6EA', '#DCC99B']]

function flower(c, p) {
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(1, Math.max(.28, Math.abs(Math.cos(p.tilt))))
  c.lineWidth = .8; c.strokeStyle = p.tone[1]; c.fillStyle = p.tone[0]
  for (let i = 0; i < 5; i++) {
    c.rotate((Math.PI * 2) / 5)
    c.beginPath(); c.ellipse(0, -p.r * .62, p.r * .36, p.r * .62, 0, 0, Math.PI * 2); c.fill(); c.stroke()
  }
  c.beginPath(); c.arc(0, 0, p.r * .24, 0, Math.PI * 2); c.fillStyle = '#E2BB4E'; c.fill()
  c.restore()
}
function petal(c, p) {
  c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.scale(Math.max(.3, Math.abs(Math.cos(p.tilt))), 1)
  c.fillStyle = p.tone[0]; c.strokeStyle = p.tone[1]; c.lineWidth = .7
  c.beginPath(); c.moveTo(0, -p.r); c.bezierCurveTo(p.r * .95, -p.r * .5, p.r * .7, p.r * .8, 0, p.r); c.bezierCurveTo(-p.r * .7, p.r * .8, -p.r * .95, -p.r * .5, 0, -p.r)
  c.fill(); c.stroke(); c.restore()
}

const FallingFlowers = forwardRef(function FallingFlowers({ active }, ref) {
  const cv = useRef(null)
  const st = useRef({ active: false, list: [], queue: 0, acc: 0 })
  useEffect(() => { st.current.active = active }, [active])
  useImperativeHandle(ref, () => ({ burst: (n = 46) => { st.current.queue += n } }), [])

  useEffect(() => {
    const canvas = cv.current, c = canvas.getContext('2d')
    if (!c || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let W = 0, H = 0, raf = 0, last = performance.now(), t = 0
    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      W = window.innerWidth; H = window.innerHeight
      canvas.width = W * dpr; canvas.height = H * dpr
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    size(); window.addEventListener('resize', size)
    const rnd = (a, b) => a + Math.random() * (b - a)
    const spawn = (fast, aboveBy = 0) => {
      const isFlower = Math.random() < .42
      st.current.list.push({
        flower: isFlower, tone: TONES[(Math.random() * TONES.length) | 0],
        x: rnd(-20, W + 20), y: -20 - aboveBy, r: isFlower ? rnd(6, 11) : rnd(5, 9),
        vy: fast ? rnd(110, 200) : rnd(42, 90), amp: rnd(14, 38), sw: rnd(.8, 1.7), ph: rnd(0, 6.3),
        rot: rnd(0, 6.3), vr: rnd(-1.6, 1.6), tilt: rnd(0, 6.3), vt: rnd(1.2, 3), drift: rnd(-8, 8),
      })
    }
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt
      const s = st.current
      if (s.active && !document.hidden) {
        s.acc += dt * (W < 600 ? 2.1 : 3.4)
        while (s.acc >= 1 && s.list.length < 70) { s.acc -= 1; spawn(false) }
      }
      while (s.queue > 0 && s.list.length < 120) { s.queue--; spawn(true, rnd(0, 380)) }
      c.clearRect(0, 0, W, H)
      for (let i = s.list.length - 1; i >= 0; i--) {
        const p = s.list[i]
        p.y += p.vy * dt; p.x += (p.drift + Math.cos(t * p.sw + p.ph) * p.amp) * dt
        p.rot += p.vr * dt; p.tilt += p.vt * dt
        if (p.y > H + 24) { s.list.splice(i, 1); continue }
        c.globalAlpha = Math.max(0, Math.min(1, (p.y + 20) / 70)) * .92
        p.flower ? flower(c, p) : petal(c, p)
      }
      c.globalAlpha = 1
    }
    raf = requestAnimationFrame(frame)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size) }
  }, [])

  return <canvas ref={cv} className="fall-fx" aria-hidden="true" />
})
export default FallingFlowers
