import { useLayoutEffect } from 'react'
import { gsap, ScrollTrigger } from '../lib/gsapSetup'
const GROUPS = ['.sec > h2', '.date-kicker', '.date-card', '.sub-title', '.letter', '.arch', '.story li', '.card', '.count-box', '.timeline li', '.wish-list blockquote', '.quote', '.m-item']
export default function useScrollReveal(ready) {
  useLayoutEffect(() => {
    if (!ready) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      GROUPS.forEach((sel) => {
        gsap.utils.toArray(sel).forEach((el, i) => {
          gsap.from(el, { opacity: 0, y: 32, duration: .8, ease: 'power2.out', delay: (i % 3) * .08,
            scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
        })
      })
      gsap.from('.arch:first-child', { x: -40, duration: .8 }); // gentle side entry for the bride card
    })
    ScrollTrigger.refresh()
    return () => mm.revert()
  }, [ready])
}
