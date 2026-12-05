import { site } from '../data/siteData'
import useCountdown from '../hooks/useCountdown'
import { toBn, fullDate, dayMonth, timeOnly, calendarLink, mapsLink } from '../lib/format'
import { Divider } from './Floral'

export function Blessing() {
  const b = site.blessing
  return (
    <section className="sec tint" id="blessing">
      <h2>{b.title}</h2><Divider />
      <p className="lead">{b.text}</p>
      <p className="ref">{b.reference}</p>
    </section>
  )
}

export function Countdown() {
  const t = useCountdown(site.weddingDate)
  const items = [['days', 'দিন'], ['hours', 'ঘণ্টা'], ['minutes', 'মিনিট'], ['seconds', 'সেকেন্ড']]
  return (
    <section className="sec" id="countdown">
      <h2>শুভক্ষণের আর বাকি</h2><Divider />
      <div className="count" role="timer" aria-live="off">
        {items.map(([k, l]) => (
          <div key={k} className="count-box"><b>{toBn(String(t[k]).padStart(2, '0'))}</b><span>{l}</span></div>
        ))}
      </div>
      <p className="lead small">{fullDate(site.weddingDate)}, {timeOnly(site.weddingDate)}</p>
    </section>
  )
}

export function Invitation() {
  const i = site.invitation
  return (
    <section className="sec tint" id="invitation">
      <div className="letter">
        <h2>{i.greeting}</h2>
        <p>{i.body}</p>
        <p className="sign">{site.bride.name} ও {site.groom.name}</p>
      </div>
    </section>
  )
}

function Profile({ role, p }) {
  return (
    <article className="arch">
      <div className="arch-photo" role="img" aria-label={`${role} এর ছবি`}>{p.photo ? <img src={p.photo} alt="" loading="lazy" /> : <span>ছবি</span>}</div>
      <p className="role">{role}</p>
      <h3>{p.full}</h3>
      <p className="parents">পিতা: {p.father}<br />মাতা: {p.mother}</p>
      <p className="intro">{p.intro}</p>
    </article>
  )
}
export function Families() {
  return (
    <section className="sec" id="families">
      <h2>দুই পরিবার, এক বন্ধন</h2><Divider />
      <div className="pair"><Profile role="কনে" p={site.bride} /><Profile role="বর" p={site.groom} /></div>
    </section>
  )
}

export function LoveStory() {
  return (
    <section className="sec tint" id="story">
      <h2>আমাদের গল্প</h2><Divider />
      <ol className="story">
        {site.story.map((s, i) => (
          <li key={i}>
            <div className="story-card">
              {s.img && <img src={s.img} alt="" loading="lazy" />}
              <time>{s.date}</time><h3>{s.title}</h3><p>{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Events() {
  return (
    <section className="sec" id="events">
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
  return (
    <section className="sec tint" id="schedule">
      <h2>বিয়ের দিনের কর্মসূচি</h2><Divider />
      <ol className="timeline">
        {site.schedule.map((s, i) => <li key={i}><b>{s.time}</b><span>{s.title}</span></li>)}
      </ol>
    </section>
  )
}

export function DressCode() {
  return (
    <section className="sec" id="dress">
      <h2>সাজপোশাক</h2><Divider />
      <div className="cards">
        {site.dress.map((d, i) => (
          <article className="card dress" key={i}>
            <span className="swatch" style={{ background: d.hex }} aria-hidden="true" />
            <h3>{d.event}</h3><p className="venue">{d.color}</p><p className="addr">{d.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Gift() {
  return (
    <section className="sec tint" id="gift">
      <p className="quote">“{site.gift}”</p>
    </section>
  )
}

export function Contact() {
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
  return (
    <footer className="footer">
      <Divider />
      <p className="hero-sub">আপনার আগমনে পূর্ণ হবে আমাদের আনন্দ</p>
      <p className="names small"><span>{site.bride.name}</span><em>ও</em><span>{site.groom.name}</span></p>
      <p className="hero-date">{fullDate(site.weddingDate)}</p>
      <p className="lead small">আপনাদের ভালোবাসা ও প্রার্থনার জন্য অন্তর থেকে কৃতজ্ঞতা।</p>
    </footer>
  )
}
