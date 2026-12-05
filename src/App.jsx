import { useEffect, useRef, useState } from 'react'
import Hero from './components/Hero'
import Gallery from './components/Gallery'
import EnvelopeIntro from './components/EnvelopeIntro'
import DrivingRoad from './components/DrivingRoad'
import MusicToggle from './components/MusicToggle'
import useScrollReveal from './hooks/useScrollReveal'
import { site } from './data/siteData'
import { Rsvp, Wishes } from './components/Forms'
import { Blessing, SaveTheDate, Countdown, Invitation, Families, Events, Schedule, Gift, Contact, Footer } from './components/Sections'

export default function App() {
  const [opened, setOpened] = useState(false)   // site revealed (hero animates, scrolling unlocked)
  const [gone, setGone] = useState(false)       // envelope removed from the page
  const audio = useRef(null)
  useEffect(() => { document.body.style.overflow = opened ? '' : 'hidden' }, [opened])
  useScrollReveal(opened)
  const intro = {
    start: () => { audio.current && audio.current.play().catch(() => {}) },
    reveal: () => { setOpened(true); window.scrollTo(0, 0) },
    done: () => setGone(true),
  }
  return (
    <div className={opened ? 'opened' : ''}>
      {site.musicUrl && <audio ref={audio} src={site.musicUrl} loop preload="none" />}
      {!gone && <EnvelopeIntro onOpen={intro} />}
      <Hero />
      <main>
        <Blessing /><SaveTheDate /><Countdown /><Invitation /><Families /><Gallery />
        <Events /><Schedule /><Gift />
        <Rsvp /><Wishes /><Contact />
      </main>
      <Footer />
      {opened && <DrivingRoad />}
      {site.musicUrl && opened && <MusicToggle audioRef={audio} />}
    </div>
  )
}
