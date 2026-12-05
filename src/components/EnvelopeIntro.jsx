import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../lib/gsapSetup'
import { useSite } from '../lib/SiteContext'
import { fullDate } from '../lib/format'
import { Corner, Flower } from './Floral'
import Petals from './Petals'

const SPARKS = Array.from({ length: 20 }, (_, i) => ({ a: (i / 20) * Math.PI * 2 + (i % 3) * .2, d: 60 + ((i * 29) % 80), s: .5 + ((i * 7) % 10) / 10 }))
const GOLD = '#d9b25b'

// Shared paper grain + the patterned lining that shows when the flap is open.
function Defs({ id }) {
  return (
    <defs>
      <filter id={`gr-${id}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4" />
        <feColorMatrix values="0 0 0 0 .25  0 0 0 0 .1  0 0 0 0 .1  0 0 0 .55 0" />
      </filter>
      <pattern id={`ln-${id}`} width="14" height="14" patternUnits="userSpaceOnUse">
        <rect width="14" height="14" fill="#f8eed6" />
        <path d="M7 1.8 L12.2 7 L7 12.2 L1.8 7 Z" fill="none" stroke={GOLD} strokeWidth=".5" opacity=".75" />
        <circle cx="7" cy="7" r="1" fill={GOLD} opacity=".7" />
      </pattern>
    </defs>
  )
}

function Lining() {            // the inside of the envelope (seen above the pocket once the flap is open)
  return (
    <svg className="env-svg" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
      <Defs id="back" />
      <linearGradient id="in-sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b2a1e" stopOpacity=".5" /><stop offset=".55" stopColor="#5b2a1e" stopOpacity=".08" /><stop offset="1" stopColor="#5b2a1e" stopOpacity=".28" /></linearGradient>
      <rect width="300" height="200" fill="url(#ln-back)" />
      <rect width="300" height="200" fill="url(#in-sh)" />
      <rect width="300" height="200" filter="url(#gr-back)" opacity=".12" />
    </svg>
  )
}

function Pocket() {            // the front of the envelope: three paper folds
  return (
    <svg className="env-svg" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
      <Defs id="front" />
      <linearGradient id="pk-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#5a1827" /><stop offset="1" stopColor="#85303f" /></linearGradient>
      <linearGradient id="pk-r" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#4c1320" /><stop offset="1" stopColor="#702737" /></linearGradient>
      <linearGradient id="pk-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a13e50" /><stop offset=".55" stopColor="#82303f" /><stop offset="1" stopColor="#64202f" /></linearGradient>
      <linearGradient id="pk-fold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".28" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
      <polygon points="0,0 150,104 0,200" fill="url(#pk-l)" />
      <polygon points="300,0 150,104 300,200" fill="url(#pk-r)" />
      <polygon points="0,200 150,104 300,200" fill="url(#pk-b)" />
      <polygon points="0,200 150,104 300,200" fill="url(#pk-fold)" opacity=".55" />
      <path d="M0 200 L150 104 L300 200" fill="none" stroke="#000" strokeOpacity=".28" strokeWidth="1.6" transform="translate(0 1.2)" />
      <path d="M0 200 L150 104 L300 200" fill="none" stroke="#ffd9a0" strokeOpacity=".4" strokeWidth=".9" />
      <path d="M0 0 L150 104 L300 0" fill="none" stroke="#ffd9a0" strokeOpacity=".32" strokeWidth="1" />
      <path d="M10 188 L150 114 L290 188" fill="none" stroke={GOLD} strokeOpacity=".55" strokeWidth=".7" />
      <rect width="300" height="200" filter="url(#gr-front)" opacity=".14" />
    </svg>
  )
}

function FlapFace({ back }) {
  return (
    <svg className="env-svg" viewBox="0 0 300 116" preserveAspectRatio="none" aria-hidden="true">
      <Defs id={back ? 'fb' : 'ff'} />
      {back ? (
        <>
          <polygon points="0,0 300,0 150,116" fill={`url(#ln-fb)`} />
          <polygon points="0,0 300,0 150,116" fill="none" stroke="#c9a24b" strokeOpacity=".7" strokeWidth="1" />
          <polygon className="shade" points="0,0 300,0 150,116" fill="#3a1410" />
        </>
      ) : (
        <>
          <linearGradient id="fl-f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8f3648" /><stop offset="1" stopColor="#6c2232" /></linearGradient>
          <polygon points="0,0 300,0 150,116" fill="url(#fl-f)" />
          <polygon points="14,5 286,5 150,101" fill="none" stroke={GOLD} strokeOpacity=".7" strokeWidth=".8" />
          <polygon points="0,0 300,0 150,116" fill="none" stroke="#ffd9a0" strokeOpacity=".4" strokeWidth="1" />
          <rect width="300" height="116" filter="url(#gr-ff)" opacity=".14" />
          <polygon className="shade" points="0,0 300,0 150,116" fill="#1d0710" />
        </>
      )}
    </svg>
  )
}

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
    const wrap = q('.env-wrap')[0], card = q('.card-in')[0]
    const tl = gsap.timeline({ onComplete: onOpen.done })

    // 0 - settle flat, controls fade away
    tl.to(q('.env'), { y: 0, rotationX: 0, rotationY: 0, duration: .6, ease: 'power2.out', overwrite: 'auto' }, 0)
      .to(q('.env-open, .intro-hint, .intro-top'), { opacity: 0, y: 10, duration: .4 }, 0)
      // 1 - ribbon and bow release before the envelope panels unfold
      .to(q('.env-ribbon'), { opacity: 0, scale: .7, duration: .55, ease: 'power2.in' }, .12)
      .to(q('.env-bow'), { y: -32, rotation: 22, opacity: 0, duration: .65, ease: 'power2.in' }, .12)
      .to(q('.fold-left'), { xPercent: -105, rotation: -8, opacity: 0, duration: .85, ease: 'power2.inOut' }, .55)
      .to(q('.fold-right'), { xPercent: 105, rotation: 8, opacity: 0, duration: .85, ease: 'power2.inOut' }, .72)
      .to(q('.fold-bottom'), { yPercent: 110, opacity: 0, duration: .8, ease: 'power2.inOut' }, .9)
      // 1 - the wax seal is pressed, then cracks in two and the halves fall away
      .to(q('.seal'), { scale: .93, duration: .2, ease: 'power2.in' }, 0)
      .to(q('.seal-ring'), { opacity: 0, duration: .15, overwrite: 'auto' }, 0)
      .to(q('.seal-half.sl'), { x: -22, y: 22, rotate: -30, opacity: 0, duration: .75, ease: 'power2.in' }, .22)
      .to(q('.seal-half.sr'), { x: 20, y: 28, rotate: 24, opacity: 0, duration: .8, ease: 'power2.in' }, .24)
      .fromTo(q('.spark'), { x: 0, y: 0, scale: 0, opacity: 1 }, {
        x: (i) => Math.cos(SPARKS[i].a) * SPARKS[i].d, y: (i) => Math.sin(SPARKS[i].a) * SPARKS[i].d - 18,
        scale: (i) => SPARKS[i].s, opacity: 0, duration: 1.2, ease: 'power3.out', stagger: .01,
      }, .26)
      // 2 - the flap lifts toward you, goes edge-on, then folds back and settles. Light and shadow follow the angle.
      .to(q('.flap'), { rotateX: 184, duration: 1.3, ease: 'power2.inOut' }, .55)
      .to(q('.flap'), { rotateX: 180, duration: .45, ease: 'sine.out' }, 1.85)
      .set(q('.flap'), { zIndex: 1 }, 1.2)                                  // edge-on: now it can slip behind the card
      .to(q('.flap-f .shade'), { opacity: .5, duration: .65, ease: 'sine.in' }, .55)
      .fromTo(q('.flap-b .shade'), { opacity: .55 }, { opacity: 0, duration: .8, ease: 'sine.out' }, 1.2)
      .fromTo(q('.flap-cast'), { opacity: 0 }, { opacity: .55, duration: .5, ease: 'sine.out' }, .6)
      .to(q('.flap-cast'), { opacity: 0, duration: .55, ease: 'sine.in' }, 1.1)
      // 3 - the card slides up out of the pocket while the camera drifts down, with a slight sway
      .to(card, { yPercent: -108, duration: 1.5, ease: 'power2.inOut' }, 1.55)
      .to(card, { rotation: -1.6, duration: .75, ease: 'sine.inOut' }, 1.6)
      .to(card, { rotation: 0, duration: .8, ease: 'sine.inOut' }, 2.35)
      .to(wrap, { y: () => wrap.offsetHeight * .26, duration: 1.5, ease: 'power2.inOut' }, 1.55)
      .to(card, { boxShadow: '0 0 60px rgba(201,162,75,.65)', duration: .9 }, 2.3)
      .set(card, { zIndex: 7 }, 3.05)                                      // fully out of the pocket: bring it to the front
      // 4 - the envelope drops away, the card comes toward you and the invitation appears behind it
      .to(q('.env-back, .env-front, .flap, .flap-cast, .env-shadow'), { y: 110, opacity: 0, duration: .9, ease: 'power2.in' }, 3.05)
      .to(card, {
        scale: 1.5, duration: 1.15, ease: 'power2.inOut',
        y: () => gsap.getProperty(card, 'y') + (window.innerHeight / 2 - (card.getBoundingClientRect().top + card.getBoundingClientRect().height / 2)),
      }, 3.05)
      .call(() => { onOpen.reveal() }, null, 3.55)
      .to(card, { scale: 1.9, opacity: 0, duration: .8, ease: 'power2.in' }, 4.0)
      .to(root.current, { opacity: 0, duration: .8, ease: 'power1.inOut' }, 4.05)
  }

  return (
    <div className="env-intro" ref={root} role="dialog" aria-modal="true" aria-label="নিমন্ত্রণপত্র">
      <div className="intro-glow" aria-hidden="true" />
      <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
      <Petals count={10} />
      <p className="intro-top">শুভ বিবাহ</p>
      <div className="env-wrap">
        <div className="env">
          <i className="env-shadow" aria-hidden="true" />
          <div className="env-back"><Lining /></div>
          <div className="card-in">
            <Flower size={26} className="ci-flower" />
            <p className="ci-s">শুভ বিবাহ</p>
            <p className="ci-n">{couple[0].name} <em>ও</em> {couple[1].name}</p>
            <span className="ci-line" aria-hidden="true" />
            <p className="ci-d">{fullDate(site.weddingDate)}</p>
            <p className="ci-s">আপনাকে সাদর আমন্ত্রণ</p>
          </div>
          <div className="env-front">
            <Pocket />
            <div className="front-text">
              {guest && <p className="to">সাদর আমন্ত্রণে: <b>{guest}</b></p>}
              <p className="front-names">{couple[0].name} <em>ও</em> {couple[1].name}</p>
            </div>
            <i className="env-sheen" />
          </div>
          <div className="env-fold fold-left" />
          <div className="env-fold fold-right" />
          <div className="env-fold fold-bottom" />
          <div className="env-ribbon"><i className="ribbon-v"/><i className="ribbon-h"/></div>
          <div className="env-bow"><i/><i/><b/></div>
          <svg className="env-svg flap-cast" viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">
            <linearGradient id="cast-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".5" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
            <polygon points="0,0 300,0 150,138" fill="url(#cast-g)" />
          </svg>
          <div className="flap">
            <div className="flap-f"><FlapFace /></div>
            <div className="flap-b"><FlapFace back /></div>
          </div>
          <button type="button" className="seal" onClick={open} aria-label="নিমন্ত্রণপত্র খুলুন" disabled={busy}>
            <i className="seal-ring" />
            <span className="seal-half sl"><b className="wax"><span>❦</span></b></span>
            <span className="seal-half sr"><b className="wax"><span>❦</span></b></span>
          </button>
          <div className="sparks" aria-hidden="true">{SPARKS.map((_, i) => <i key={i} className="spark" />)}</div>
        </div>
      </div>
      <button className="btn env-open" onClick={open} autoFocus disabled={busy}>নিমন্ত্রণপত্র খুলুন</button>
      <p className="intro-hint">অথবা গালার সিলে ছুঁয়ে দিন</p>
    </div>
  )
}
