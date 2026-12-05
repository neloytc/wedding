import { useEffect, useRef, useState } from 'react'
import { useSite } from '../lib/SiteContext'
import { Divider } from './Floral'

export default function Gallery() {
  const { site } = useSite()
  const items = site.gallery
  const [open, setOpen] = useState(null)
  const startX = useRef(0)
  const go = (d) => setOpen((i) => (i + d + items.length) % items.length)
  useEffect(() => {
    if (open === null) return
    const key = (e) => { if (e.key === 'Escape') setOpen(null); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = '' }
  }, [open])
  const tile = (g, big) => g.src
    ? <img src={g.src} alt={g.cap} loading="lazy" decoding="async" style={{ aspectRatio: g.ratio || undefined }} />
    : <div className={'ph' + (big ? ' big' : '')} style={{ aspectRatio: g.ratio }}><span>{g.cat}</span></div>
  return (
    <section className="sec" id="gallery">
      <h2>টুকরো মুহূর্ত</h2><p className="sub-title">পথে পথে চলতে চলতে</p><Divider />
      <div className="masonry">
        {items.map((g, i) => (
          <button key={g.id} className="m-item" onClick={() => setOpen(i)} aria-label={`${g.cap} বড় করে দেখুন`}>{tile(g)}</button>
        ))}
      </div>
      {open !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="ছবি"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => { startX.current = e.touches[0].clientX }}
          onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - startX.current; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1) }}>
          <button className="lb-x" onClick={() => setOpen(null)} aria-label="বন্ধ করুন">×</button>
          <button className="lb-nav l" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="আগের ছবি">‹</button>
          <figure onClick={(e) => e.stopPropagation()}>{tile(items[open], true)}<figcaption>{items[open].cap}</figcaption></figure>
          <button className="lb-nav r" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="পরের ছবি">›</button>
        </div>
      )}
    </section>
  )
}
