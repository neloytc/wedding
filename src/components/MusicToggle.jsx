import { useEffect, useState } from 'react'
export default function MusicToggle({ audioRef }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const a = audioRef.current; if (!a) return
    const p = () => setOn(true), s = () => setOn(false)
    a.addEventListener('play', p); a.addEventListener('pause', s)
    return () => { a.removeEventListener('play', p); a.removeEventListener('pause', s) }
  }, [audioRef])
  const toggle = () => { const a = audioRef.current; if (a.paused) a.play().catch(() => {}); else a.pause() }
  return <button className="music" onClick={toggle} aria-pressed={on} aria-label={on ? 'গান বন্ধ করুন' : 'গান চালু করুন'}>{on ? '♪' : '♪̸'}</button>
}
