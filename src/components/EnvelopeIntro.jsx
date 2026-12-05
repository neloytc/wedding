import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsapSetup'
import { site } from '../data/siteData'
import { fullDate } from '../lib/format'
import { Corner } from './Floral'
import Petals from './Petals'

export default function EnvelopeIntro({ onOpen }) {
  const root = useRef(null)
  const [busy, setBusy] = useState(false)
  const guest = (new URLSearchParams(window.location.search).get('guest') || '').slice(0, 60)

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.env-wrap', { y: 40, opacity: 0, duration: 1, ease: 'power3.out' })
      gsap.from('.env-open', { opacity: 0, duration: .8, delay: .8 })
    }, root)
    return () => ctx.revert()
  }, [])

  const open = () => {
    if (busy) return
    setBusy(true)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    onOpen.start && onOpen.start()
    if (reduce) { onOpen.done(); return }
    const q = gsap.utils.selector(root)
    gsap.timeline({ onComplete: onOpen.done })
      .to(q('.env-open'), { opacity: 0, y: 10, duration: .3 })
      .to(q('.seal'), { scale: 0, opacity: 0, duration: .35 }, 0)
      .to(q('.flap'), { rotateX: 180, duration: .9, ease: 'power2.inOut' }, .2)
      .set(q('.flap'), { zIndex: 1 }, .65)
      .to(q('.card-in'), { yPercent: -68, duration: 1, ease: 'power2.out' }, .9)
      .to(q('.env-wrap'), { scale: 1.12, duration: 1.1, ease: 'power1.inOut' }, 1.4)
      .to(root.current, { opacity: 0, duration: .9, ease: 'power1.in' }, 2.3)
  }

  return (
    <div className="env-intro" ref={root} role="dialog" aria-modal="true" aria-label="নিমন্ত্রণপত্র">
      <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
      <Petals count={10} />
      <p className="intro-top">শুভ বিবাহ</p>
      <div className="env-wrap">
        <div className="env">
          <div className="env-back" />
          <div className="card-in">
            <p className="ci-s">শুভ বিবাহ</p>
            <p className="ci-n">{site.bride.name} <em>ও</em> {site.groom.name}</p>
            <p className="ci-d">{fullDate(site.weddingDate)}</p>
            <p className="ci-s">আপনাকে সাদর আমন্ত্রণ</p>
          </div>
          <div className="env-front">
            <div className="front-text">
              {guest && <p className="to">সাদর আমন্ত্রণে: <b>{guest}</b></p>}
              <p className="front-names">{site.bride.name} <em>ও</em> {site.groom.name}</p>
              <p className="front-date">{fullDate(site.weddingDate)}</p>
            </div>
          </div>
          <div className="flap"><span className="seal">❦</span></div>
        </div>
      </div>
      <button className="btn env-open" onClick={open} autoFocus disabled={busy}>নিমন্ত্রণপত্র খুলুন</button>
    </div>
  )
}
