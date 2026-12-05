import { useEffect, useState } from 'react'

// Fixed round button, bottom-right. Tap = mute / unmute. (If the browser blocked autoplay, one tap starts the music.)
const state = (a) => !!a && !a.paused && !a.muted

export default function MusicToggle({ audioRef }) {
  const [on, setOn] = useState(() => state(audioRef.current))
  useEffect(() => {
    const a = audioRef.current; if (!a) return
    const sync = () => setOn(state(a))
    sync()
    const ev = ['play', 'pause', 'volumechange']
    ev.forEach((e) => a.addEventListener(e, sync))
    return () => ev.forEach((e) => a.removeEventListener(e, sync))
  }, [audioRef])

  const toggle = () => {
    const a = audioRef.current; if (!a) return
    if (a.paused) { a.muted = false; a.play().catch(() => {}); return }
    a.muted = !a.muted
  }
  return (
    <button type="button" className={'music' + (on ? ' on' : '')} onClick={toggle} aria-pressed={on}
      aria-label={on ? 'গান বন্ধ করুন (মিউট)' : 'গান চালু করুন'}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9.5v5h3.6L12.5 19V5L7.6 9.5H4z" fill="currentColor" stroke="none" />
        {on ? (<><path className="w1" d="M15.6 9.2a4 4 0 0 1 0 5.6" /><path className="w2" d="M18.2 6.6a7.6 7.6 0 0 1 0 10.8" /></>)
            : (<path d="M16 9.5l5 5M21 9.5l-5 5" />)}
      </svg>
    </button>
  )
}
