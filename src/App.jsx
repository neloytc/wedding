import { useEffect, useRef, useState } from 'react'
import './styles/main.css'
import { gsap } from './lib/gsapSetup'
import { SiteProvider, useSite } from './lib/SiteContext'
import Hero from './components/Hero'
import Gallery from './components/Gallery'
import EnvelopeIntro from './components/EnvelopeIntro'
import DrivingRoad from './components/DrivingRoad'
import MusicToggle from './components/MusicToggle'
import useScrollReveal from './hooks/useScrollReveal'
import { Rsvp, Wishes } from './components/Forms'
import { Blessing, SaveTheDate, Countdown, Invitation, Families, Events, Schedule, Gift, Contact, Footer } from './components/Sections'

function Page() {
  const { site, ready } = useSite()
  const [opened, setOpened] = useState(false)   // site revealed (hero animates, scrolling unlocked)
  const [gone, setGone] = useState(false)       // envelope removed from the page
  const audio = useRef(null)
  useEffect(() => { document.body.style.overflow = opened ? '' : 'hidden' }, [opened])
  useScrollReveal(opened)

  // Music: on the tap the browser lets us start the audio, but silently (muted) so it is "unlocked".
  // The sound begins from 0:00 the moment the envelope has opened and the invitation is revealed.
  const vol = Math.min(1, Math.max(0, Number(site.musicVolume ?? 0.6)))
  const intro = {
    start: () => { const a = audio.current; if (!a) return; a.muted = true; a.currentTime = 0; a.play().catch(() => {}) },
    reveal: () => {
      setOpened(true); window.scrollTo(0, 0)
      const a = audio.current; if (!a) return
      a.currentTime = 0; a.volume = 0; a.muted = false
      a.play().catch(() => {})
      gsap.to(a, { volume: vol, duration: 3, ease: 'power1.in' })
    },
    done: () => setGone(true),
  }
  if (!ready) return null
  return (
    <div className={opened ? 'opened' : ''}>
      {site.musicUrl && <audio ref={audio} src={site.musicUrl} loop preload="auto" playsInline />}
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

export default function App() { return <SiteProvider><Page /></SiteProvider> }
