import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsapSetup'
import { useSite } from '../lib/SiteContext'
import { fullDate } from '../lib/format'
import { Corner, Flower } from './Floral'
import Petals from './Petals'

const SPARKS = Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * Math.PI * 2 + (i % 3) * .2, d: 70 + ((i * 29) % 90), s: .5 + ((i * 7) % 10) / 10 }))

export default function EnvelopeIntro({ onOpen }) {
  const { site, couple } = useSite()
  const root = useRef(null), idle = useRef(null), tilt = useRef(null)
  const [busy, setBusy] = useState(false)
  const guest = (new URLSearchParams(window.location.search).get('guest') || '').slice(0, 60)
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.intro-top', { opacity: 0, y: -14, duration: 1, ease: 'power2.out' })
      gsap.from('.env-wrap', { y: 70, opacity: 0, scale: .92, duration: 1.3, ease: 'power3.out', delay: .15 })
      gsap.from('.env-open', { opacity: 0, y: 12, duration: .9, delay: 1 })
      gsap.from('.intro-hint', { opacity: 0, duration: .9, delay: 1.3 })
      if (reduce) return
      const env = root.current.querySelector('.env')
      gsap.set(env, { transformPerspective: 1100 })
      idle.current = gsap.to('.env', { y: -7, duration: 2.6, ease: 'sine.inOut', repeat: -1, yoyo: true, delay: 1.2 })
      gsap.to('.seal-ring', { scale: 1.55, opacity: 0, duration: 2, ease: 'power1.out', repeat: -1, delay: 1.4 })
      gsap.fromTo('.env-sheen', { xPercent: -130 }, { xPercent: 130, duration: 2.4, ease: 'power1.inOut', repeat: -1, repeatDelay: 3.2, delay: 1.6 })
      const rx = gsap.quickTo(env, 'rotationY', { duration: .8, ease: 'power3.out' })
      const ry = gsap.quickTo(env, 'rotationX', { duration: .8, ease: 'power3.out' })
      tilt.current = (e) => { rx(((e.clientX / window.innerWidth) - .5) * 12); ry(((e.clientY / window.innerHeight) - .5) * -8) }
      window.addEventListener('pointermove', tilt.current)
    }, root)
    return () => { if (tilt.current) window.removeEventListener('pointermove', tilt.current); ctx.revert() }
  }, [])

  const open = () => {
    if (busy) return
    setBusy(true)
    onOpen.start && onOpen.start()
    if (reduce) { onOpen.reveal(); onOpen.done(); return }
    if (tilt.current) window.removeEventListener('pointermove', tilt.current)
    if (idle.current) idle.current.kill()
    const q = gsap.utils.selector(root)
    const tl = gsap.timeline({ onComplete: onOpen.done })
    tl.to(q('.env'), { y: 0, rotationX: 0, rotationY: 0, duration: .5, ease: 'power2.out', overwrite: 'auto' }, 0)
      .to(q('.env-open, .intro-hint, .intro-top'), { opacity: 0, y: 10, duration: .35 }, 0)
      // wax seal: little press, then it cracks away
      .to(q('.seal'), { scale: .9, duration: .18, ease: 'power2.in' }, 0)
      .to(q('.seal'), { scale: 1.35, rotate: 24, opacity: 0, duration: .5, ease: 'power3.out' }, .18)
      .fromTo(q('.spark'), { x: 0, y: 0, scale: 0, opacity: 1 }, {
        x: (i) => Math.cos(SPARKS[i].a) * SPARKS[i].d, y: (i) => Math.sin(SPARKS[i].a) * SPARKS[i].d - 20,
        scale: (i) => SPARKS[i].s, opacity: 0, duration: 1.3, ease: 'power3.out', stagger: .012,
      }, .22)
      // flap swings open (real 3D), then tucks behind the card
      .to(q('.flap'), { rotateX: 180, duration: 1.15, ease: 'power3.inOut' }, .4)
      .set(q('.flap'), { zIndex: 1 }, .95)
      // card glides out, settles, glows
      .to(q('.card-in'), { yPercent: -72, duration: 1.2, ease: 'power3.out' }, 1.05)
      .to(q('.card-in'), { boxShadow: '0 0 60px rgba(201,162,75,.65)', duration: .9 }, 1.5)
      .to(q('.env-front, .env-back, .flap'), { y: 70, opacity: 0, duration: .9, ease: 'power2.in' }, 2)
      .to(q('.card-in'), { scale: 1.18, y: 40, duration: 1.1, ease: 'power2.inOut' }, 2)
      .call(() => { onOpen.reveal() }, null, 2.7)
      .to(q('.card-in'), { scale: 1.5, opacity: 0, duration: .9, ease: 'power2.in' }, 2.8)
      .to(root.current, { opacity: 0, duration: .9, ease: 'power1.inOut' }, 2.9)
  }

  return (
    <div className="env-intro" ref={root} role="dialog" aria-modal="true" aria-label="নিমন্ত্রণপত্র">
      <div className="intro-glow" aria-hidden="true" />
      <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
      <Petals count={10} />
      <p className="intro-top">শুভ বিবাহ</p>
      <div className="env-wrap">
        <div className="env">
          <div className="env-back"><i className="env-liner" /></div>
          <div className="card-in">
            <Flower size={26} className="ci-flower" />
            <p className="ci-s">শুভ বিবাহ</p>
            <p className="ci-n">{couple[0].name} <em>ও</em> {couple[1].name}</p>
            <span className="ci-line" aria-hidden="true" />
            <p className="ci-d">{fullDate(site.weddingDate)}</p>
            <p className="ci-s">আপনাকে সাদর আমন্ত্রণ</p>
          </div>
          <div className="env-front">
            <div className="front-text">
              {guest && <p className="to">সাদর আমন্ত্রণে: <b>{guest}</b></p>}
              <p className="front-names">{couple[0].name} <em>ও</em> {couple[1].name}</p>
            </div>
            <i className="env-sheen" />
          </div>
          <div className="flap"><i className="flap-f" /><i className="flap-b" /></div>
          <button type="button" className="seal" onClick={open} aria-label="নিমন্ত্রণপত্র খুলুন" disabled={busy}>
            <i className="seal-ring" /><span>❦</span>
          </button>
          <div className="sparks" aria-hidden="true">{SPARKS.map((_, i) => <i key={i} className="spark" />)}</div>
        </div>
      </div>
      <button className="btn env-open" onClick={open} autoFocus disabled={busy}>নিমন্ত্রণপত্র খুলুন</button>
      <p className="intro-hint">অথবা গালার সিলে ছুঁয়ে দিন</p>
    </div>
  )
}
