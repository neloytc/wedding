import { useSite } from '../lib/SiteContext'
import useCountdown from '../hooks/useCountdown'
import { toBn, dateParts, timeBn, fullDate, dayMonth, timeOnly, calendarLink, mapsLink } from '../lib/format'
import { Divider, Flower } from './Floral'

export function Blessing() {
  const { site, couple } = useSite()
  const b = site.blessing
  return (
    <section className="sec tint" id="blessing">
      <h2>{b.title}</h2><Divider />
      <p className="lead">{b.text}</p>
      <p className="ref">{b.reference}</p>
    </section>
  )
}

/* "সামনেই আমাদের শুভদিন" – corner button + date details, placed just above the countdown */
export function SaveTheDate() {
  const { site, couple } = useSite()
  const d = dateParts(site.weddingDate)
  const go = () => document.getElementById('countdown')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <section className="sec date-sec" id="shubhodin">
      <button type="button" className="corner-btn" onClick={go}><i aria-hidden="true">✦</i>সামনেই আমাদের শুভদিন</button>
      <p className="date-kicker">দিনটি মনে রাখবেন</p>
      <div className="date-card">
        <Flower size={30} className="date-flower" />
        <p className="d-week">{d.weekday}</p>
        <p className="d-day">{d.dayMonth}</p>
        <p className="d-year">{d.year}</p>
        <span className="d-line" aria-hidden="true" />
        <p className="d-time">সময়: <b>{timeBn(site.weddingDate)}</b></p>
      </div>
    </section>
  )
}

export function Countdown() {
  const { site, couple } = useSite()
  const t = useCountdown(site.weddingDate)
  const items = [['days', 'দিন'], ['hours', 'ঘণ্টা'], ['minutes', 'মিনিট'], ['seconds', 'সেকেন্ড']]
  return (
    <section className="sec tint" id="countdown">
      <h2>শুভক্ষণের আর বাকি</h2><Divider />
      <div className="count" role="timer" aria-live="off">
        {items.map(([k, l]) => (
          <div key={k} className="count-box"><b>{toBn(String(t[k]).padStart(2, '0'))}</b><span>{l}</span></div>
        ))}
      </div>
    </section>
  )
}

export function Invitation() {
  const { site, couple } = useSite()
  const i = site.invitation
  return (
    <section className="sec" id="invitation">
      <div className="letter">
        <h2>{i.greeting}</h2>
        <p>{i.body}</p>
        <p className="sign">{couple[0].name} ও {couple[1].name}</p>
      </div>
    </section>
  )
}

function Profile({ role, p }) {
  return (
    <article className="arch">
      <Flower size={34} className="arch-flower" />
      <p className="role">{role}</p>
      <h3>{p.full}</h3>
      <span className="arch-line" aria-hidden="true" />
      <dl className="parents">
        <div><dt>পিতা</dt><dd>{p.father}</dd></div>
        <div><dt>মাতা</dt><dd>{p.mother}</dd></div>
      </dl>
    </article>
  )
}
export function Families() {
  const { site, couple } = useSite()
  return (
    <section className="sec tint" id="families">
      <h2>দুই পরিবার, এক বন্ধন</h2><Divider />
      <div className="pair"><Profile role="বর" p={site.groom} /><Profile role="কনে" p={site.bride} /></div>
    </section>
  )
}

export function Events() {
  const { site, couple } = useSite()
  return (
    <section className="sec tint" id="events">
      <h2>আনন্দ-আয়োজন</h2><Divider />
      <div className="cards">
        {site.events.map((ev) => (
          <article className="card" key={ev.id}>
            <h3>{ev.name}</h3>
            <p className="when">{dayMonth(ev.start)}<br />{timeOnly(ev.start)}</p>
            <p className="venue">{ev.venue}</p><p className="addr">{ev.address}</p>
            <div className="btns">
              <a className="btn ghost" href={mapsLink(ev)} target="_blank" rel="noopener noreferrer">ম্যাপে দেখুন</a>
              <a className="btn ghost" href={calendarLink(ev)} target="_blank" rel="noopener noreferrer">ক্যালেন্ডারে যোগ করুন</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Schedule() {
  const { site, couple } = useSite()
  return (
    <section className="sec" id="schedule">
      <h2>বিয়ের দিনের কর্মসূচি</h2><Divider />
      <ol className="timeline">
        {site.schedule.map((s, i) => <li key={i}><b>{s.time}</b><span>{s.title}</span></li>)}
      </ol>
    </section>
  )
}

export function Gift() {
  const { site, couple } = useSite()
  return (
    <section className="sec tint" id="gift">
      <p className="quote">“{site.gift}”</p>
    </section>
  )
}

export function Contact() {
  const { site, couple } = useSite()
  return (
    <section className="sec" id="contact">
      <h2>কোনো সাহায্য লাগবে?</h2><Divider />
      <div className="cards">
        {site.contacts.map((c, i) => (
          <article className="card" key={i}>
            <h3>{c.side}</h3><p className="venue">{c.name}</p>
            <p className="addr">{toBn(c.phone)}</p>
            <a className="btn" href={`tel:${c.phone}`}>ফোন করুন</a>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Footer() {
  const { site, couple } = useSite()
  return (
    <footer className="footer">
      <Divider />
      <p className="hero-sub">আপনার আগমনে পূর্ণ হবে আমাদের আনন্দ</p>
      <p className="names small"><span>{couple[0].name}</span><em>ও</em><span>{couple[1].name}</span></p>
      <p className="hero-date">{fullDate(site.weddingDate)}</p>
      <p className="lead small">আপনাদের ভালোবাসা ও প্রার্থনার জন্য অন্তর থেকে কৃতজ্ঞতা।</p>
    </footer>
  )
}
