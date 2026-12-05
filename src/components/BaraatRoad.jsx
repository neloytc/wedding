import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsapSetup'
import BaraatCar from './BaraatCar'
import Petals from './Petals'
import { Flower } from './Floral'

function Gate() {
  return (
    <svg className="gate" viewBox="0 0 120 170" aria-hidden="true">
      <path d="M14 170 V70 Q14 14 60 14 Q106 14 106 70 V170" fill="none" stroke="#9C7A22" strokeWidth="9" />
      <path d="M14 170 V70 Q14 14 60 14 Q106 14 106 70 V170" fill="none" stroke="#FBF6EA" strokeWidth="4" />
      {[[22,50],[30,28],[46,17],[60,13],[74,17],[90,28],[98,50],[16,80],[104,80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill={['#F1CFD3', '#B84A5A', '#C9A24B'][i % 3]} stroke="#9C7A22" strokeWidth=".8" />)}
    </svg>
  )
}

export default function BaraatRoad({ caption, gate = false, rtl = false }) {
  const root = useRef(null), car = useRef(null)
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const el = car.current, track = root.current.querySelector('.road-track')
      const wheels = [...el.querySelectorAll('.wheel')], body = el.querySelector('.car-body')
      wheels.forEach((w) => gsap.set(w, { svgOrigin: `${w.dataset.cx} 112` }))
      const span = () => track.clientWidth / 2 + el.clientWidth / 2 + 20
      const stop = () => (gate ? track.clientWidth / 2 - el.clientWidth / 2 - Math.min(110, track.clientWidth * .2) : span())
      const dir = rtl ? -1 : 1
      gsap.fromTo(el, { x: () => -dir * span() }, {
        x: () => dir * stop(), ease: 'none', immediateRender: true,
        scrollTrigger: {
          trigger: track, start: 'top 92%', end: 'bottom 30%', scrub: 0.6, invalidateOnRefresh: true,
          onUpdate: (self) => {
            const dist = (stop() + span()) * self.progress
            const rpx = 24 * (el.clientWidth / 360)
            const deg = (dist / rpx) * (180 / Math.PI)
            wheels.forEach((w) => gsap.set(w, { rotation: rtl ? deg : deg }))
            gsap.set(body, { y: Math.sin(self.progress * 90) * 1.3 })
          },
        },
      })
    })
    return () => mm.revert()
  }, [gate, rtl])
  return (
    <section className="road" ref={root}>
      <p className="road-caption">{caption}</p>
      <Petals count={6} />
      <div className="road-track">
        {gate && <Gate />}
        <div className="car" ref={car}><BaraatCar flip={rtl} /></div>
      </div>
      <div className="road-ground"><i /></div>
      <Flower size={34} className="road-flower f1" /><Flower size={26} className="road-flower f2" />
    </section>
  )
}
