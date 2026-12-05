import { useEffect, useRef, useState } from 'react'
import Hero from './components/Hero'
import Gallery from './components/Gallery'
import EnvelopeIntro from './components/EnvelopeIntro'
import BaraatRoad from './components/BaraatRoad'
import MusicToggle from './components/MusicToggle'
import useScrollReveal from './hooks/useScrollReveal'
import { site } from './data/siteData'
import { Rsvp, Wishes } from './components/Forms'
import { Blessing, Countdown, Invitation, Families, LoveStory, Events, Schedule, DressCode, Gift, Contact, Footer } from './components/Sections'

export default function App() {
  const [opened, setOpened] = useState(false)
  const audio = useRef(null)
  useEffect(() => { document.body.style.overflow = opened ? '' : 'hidden' }, [opened])
  useScrollReveal(opened)
  const intro = { start: () => { audio.current && audio.current.play().catch(() => {}) }, done: () => { setOpened(true); window.scrollTo(0, 0) } }
  return (
    <div className={opened ? 'opened' : ''}>
      {site.musicUrl && <audio ref={audio} src={site.musicUrl} loop preload="none" />}
      {!opened && <EnvelopeIntro onOpen={intro} />}
      <Hero />
      <BaraatRoad caption="শুরু হলো দুজনের পথচলা…" gate />
      <main>
        <Blessing /><Countdown /><Invitation /><Families /><LoveStory /><Gallery />
        <BaraatRoad caption="চলুন, আনন্দের পথে" />
        <Events /><Schedule /><DressCode /><Gift />
        <BaraatRoad caption="আপনার আসার অপেক্ষায়" rtl />
        <Rsvp /><Wishes /><Contact />
      </main>
      <BaraatRoad caption="আর তারপর…" gate />
      <Footer />
      {site.musicUrl && opened && <MusicToggle audioRef={audio} />}
    </div>
  )
}
