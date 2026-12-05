import { site } from '../data/siteData'
import { fullDate } from '../lib/format'
import { Corner } from './Floral'
import Petals from './Petals'
export default function Hero() {
  return (
    <header className="hero" id="top">
      <Petals count={14} /><Corner pos="tl" /><Corner pos="tr" /><Corner pos="bl" /><Corner pos="br" />
      <p className="hero-sub">শুভ বিবাহ</p>
      <h1 className="names">
        <span>{site.bride.name}</span><em>ও</em><span>{site.groom.name}</span>
      </h1>
      <p className="hero-msg">{site.headline}</p>
      <p className="hero-date">{fullDate(site.weddingDate)}</p>
      <a className="scroll-hint" href="#blessing" aria-label="নিচে স্ক্রল করুন"><i /></a>
    </header>
  )
}
