import { useEffect, useRef } from 'react'

// Scrolls the page down by itself at `speed` pixels per second.
// - As soon as the visitor scrolls / touches / presses a key, we hand control back to them.
// - Once they have been still for 2 seconds, the page starts moving again (easing in).
// - It also waits while a form field is focused, while a dialog (gallery) is open, or while `paused` is true
//   (the pause button). It stops at the bottom of the page.
const RESUME_AFTER_MS = 2000

export default function useAutoScroll({ enabled, speed, paused }) {
  const live = useRef({ speed, paused })
  live.current = { speed, paused }

  useEffect(() => {
    if (!enabled) return
    const root = document.documentElement
    const before = root.style.scrollBehavior
    root.style.scrollBehavior = 'auto'               // the page CSS says "smooth"; we move it ourselves, frame by frame

    let pos = window.scrollY, applied = pos, v = 0, lastUser = -1e9, raf = 0, last = performance.now()
    const touched = () => { lastUser = performance.now() }
    const events = ['wheel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'pointerdown', 'keydown']
    events.forEach((e) => window.addEventListener(e, touched, { passive: true }))

    const tick = (now) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(.05, (now - last) / 1000); last = now
      const y = window.scrollY
      if (Math.abs(y - applied) > 1.5) lastUser = now  // moved by someone else: finger momentum, scrollbar, a link…
      const a = document.activeElement
      const typing = a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)
      const modal = document.body.style.overflow === 'hidden'
      const idle = now - lastUser >= RESUME_AFTER_MS && !live.current.paused && !typing && !modal && !document.hidden
      const max = Math.max(0, root.scrollHeight - window.innerHeight)
      if (!idle || y >= max - .5) { pos = y; applied = y; v = 0; return }
      v += (Math.max(0, live.current.speed) - v) * (1 - Math.exp(-dt * 2.2))   // ease in
      pos = Math.min(max, pos + v * dt)
      window.scrollTo({ top: pos, behavior: 'instant' })
      applied = pos
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      events.forEach((e) => window.removeEventListener(e, touched))
      root.style.scrollBehavior = before
    }
  }, [enabled])
}
