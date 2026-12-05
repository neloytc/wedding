import { useSite } from '../lib/SiteContext'
import { fullDate } from '../lib/format'
import { Corner, Flower } from './Floral'
import Petals from './Petals'

export default function Hero() {
  const { site, couple } = useSite()
  const down = () => document.getElementById('blessing')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <header className="hero" id="top">
      <Petals count={14} />
      <Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
      <div className="hero-inner">
        <p className="hero-sub">শুভ বিবাহ</p>
        <h1 className="names">
          <span>{couple[0].name}</span><em>ও</em><span>{couple[1].name}</span>
        </h1>
        <div className="hero-orn" aria-hidden="true"><i /><Flower size={26} /><i /></div>
        <p className="hero-msg">{site.headline}</p>
        <p className="hero-date">{fullDate(site.weddingDate)}</p>
      </div>
      <button type="button" className="scroll-hint" onClick={down} aria-label="নিচে স্ক্রল করুন"><i /></button>
    </header>
  )
}
