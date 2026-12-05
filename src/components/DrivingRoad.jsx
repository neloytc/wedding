import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsapSetup'
import BaraatCar from './BaraatCar'

// One fixed road at the bottom of the screen. The car drives forward as the person scrolls down,
// wheels spin, the lane and roadside move, and all the writing slides up behind it.
function Gate() {
  return (
    <svg className="drive-gate" viewBox="0 0 120 170" aria-hidden="true">
      <path d="M14 170 V70 Q14 14 60 14 Q106 14 106 70 V170" fill="none" stroke="#9C7A22" strokeWidth="9" />
      <path d="M14 170 V70 Q14 14 60 14 Q106 14 106 70 V170" fill="none" stroke="#FBF6EA" strokeWidth="4" />
      {[[22, 50], [30, 28], [46, 17], [60, 13], [74, 17], [90, 28], [98, 50], [16, 80], [104, 80]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6" fill={['#F1CFD3', '#B84A5A', '#C9A24B'][i % 3]} stroke="#9C7A22" strokeWidth=".8" />
      ))}
    </svg>
  )
}

export default function DrivingRoad() {
  const root = useRef(null)
  useLayoutEffect(() => {
    const el = root.current
    const car = el.querySelector('.drive-car'), body = el.querySelector('.car-body')
    const lane = el.querySelector('.drive-lane'), hedge = el.querySelector('.drive-hedge')
    const wheels = [...el.querySelectorAll('.wheel')]
    wheels.forEach((w) => gsap.set(w, { svgOrigin: `${w.dataset.cx} 112` }))
    gsap.set(body, { svgOrigin: '180 112' })
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    gsap.from(el, { y: 90, opacity: 0, duration: 1.1, ease: 'power3.out', delay: .2 })
    if (reduce) return // static car for people who prefer less motion

    let cur = window.scrollY, last = cur, vel = 0
    const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    const render = (time, dtMs) => {
      const target = window.scrollY
      const k = 1 - Math.exp(-(dtMs || 16) / 1000 * 7)       // frame-rate independent smoothing
      cur += (target - cur) * k
      if (Math.abs(target - cur) < .05) cur = target
      vel += ((cur - last) - vel) * .2; last = cur

      const carW = car.clientWidth, vw = window.innerWidth
      const pad = Math.min(24, vw * .04), gateRoom = Math.min(90, vw * .16)
      const p = Math.min(1, Math.max(0, cur / maxScroll()))
      gsap.set(car, { x: pad + p * Math.max(0, vw - carW - pad * 2 - gateRoom) })

      const r = 24 * (carW / 360)                              // wheel radius in px
      const deg = (cur / r) * (180 / Math.PI)
      wheels.forEach((w) => gsap.set(w, { rotation: deg }))
      const speed = Math.min(1, Math.abs(vel) / 14)
      gsap.set(body, { y: Math.sin(cur * .09) * 1.4 * speed, rotation: Math.max(-1.6, Math.min(1.6, vel * .08)) })
      lane.style.backgroundPositionX = `${-cur}px`
      hedge.style.backgroundPositionX = `${-cur * .45}px`
    }
    gsap.ticker.add(render)
    return () => gsap.ticker.remove(render)
  }, [])

  return (
    <div className="drive" ref={root} aria-hidden="true">
      <div className="drive-hedge" />
      <Gate />
      <div className="drive-car"><BaraatCar /></div>
      <div className="drive-ground"><div className="drive-lane" /></div>
    </div>
  )
}
