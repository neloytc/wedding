// Small round pause / play button above the music button, so a guest can stop the automatic scrolling.
export default function AutoScrollToggle({ paused, onToggle }) {
  return (
    <button type="button" className={'autoscroll' + (paused ? ' paused' : '')} onClick={onToggle} aria-pressed={paused}
      aria-label={paused ? 'অটো স্ক্রল চালু করুন' : 'অটো স্ক্রল থামান'}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M8 5.5v13l11-6.5z" /> : <><rect x="6.5" y="5" width="4" height="14" rx="1.2" /><rect x="13.5" y="5" width="4" height="14" rx="1.2" /></>}
      </svg>
    </button>
  )
}
