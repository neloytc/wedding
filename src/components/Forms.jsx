import { useState } from 'react'
import { useSite } from '../lib/SiteContext'
import { submitRsvp, submitWish } from '../lib/api'
import { Divider } from './Floral'

const NET = 'পাঠানো যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'

export function Rsvp() {
  const [f, setF] = useState({ name: '', attending: 'yes', side: 'bride', guests: 1, phone: '', message: '' })
  const [err, setErr] = useState({}); const [res, setRes] = useState(null); const [busy, setBusy] = useState(false)
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = async (e) => {
    e.preventDefault()
    const er = {}
    if (f.name.trim().length < 2) er.name = 'আপনার নাম লিখুন।'
    const g = Number(f.guests); if (f.attending === 'yes' && (!Number.isInteger(g) || g < 1 || g > 10)) er.guests = '১ থেকে ১০ এর মধ্যে সংখ্যা দিন।'
    if (f.phone && !/^[0-9০-৯+\-\s]{7,16}$/.test(f.phone)) er.phone = 'সঠিক ফোন নম্বর দিন।'
    setErr(er); if (Object.keys(er).length) return
    setBusy(true)
    try {
      const r = await submitRsvp({ ...f, guests: f.attending === 'yes' ? g : 0 })
      setRes(r.status)
    } catch { setErr({ form: NET }) }
    setBusy(false)
  }
  if (res) return (
    <section className="sec" id="rsvp"><h2>ধন্যবাদ</h2><Divider />
      <p className="lead">{res === 'updated' ? 'আপনার আগের উত্তর হালনাগাদ করা হয়েছে।' : 'আপনার উত্তর আমাদের কাছে পৌঁছে গেছে।'}</p>
    </section>)
  return (
    <section className="sec" id="rsvp">
      <h2>আপনি আসছেন তো?</h2><Divider />
      <form className="form" onSubmit={submit} noValidate>
        <label>আপনার নাম<input value={f.name} onChange={set('name')} autoComplete="name" maxLength="80" />{err.name && <small role="alert">{err.name}</small>}</label>
        <fieldset><legend>আপনার উত্তর</legend>
          <label className="opt"><input type="radio" name="att" checked={f.attending === 'yes'} onChange={() => setF({ ...f, attending: 'yes' })} />সানন্দে আসছি</label>
          <label className="opt"><input type="radio" name="att" checked={f.attending === 'no'} onChange={() => setF({ ...f, attending: 'no' })} />আসা হচ্ছে না</label>
        </fieldset>
        <fieldset><legend>কোন পক্ষের অতিথি</legend>
          <label className="opt"><input type="radio" name="side" checked={f.side === 'bride'} onChange={() => setF({ ...f, side: 'bride' })} />কনের পক্ষ</label>
          <label className="opt"><input type="radio" name="side" checked={f.side === 'groom'} onChange={() => setF({ ...f, side: 'groom' })} />বরের পক্ষ</label>
        </fieldset>
        {f.attending === 'yes' && <label>মোট কতজন আসবেন<input type="number" min="1" max="10" value={f.guests} onChange={set('guests')} />{err.guests && <small role="alert">{err.guests}</small>}</label>}
        <label>ফোন নম্বর (ইচ্ছাধীন)<input type="tel" value={f.phone} onChange={set('phone')} autoComplete="tel" maxLength="16" />{err.phone && <small role="alert">{err.phone}</small>}</label>
        <label>দুটি কথা (ইচ্ছাধীন)<textarea rows="3" maxLength="400" value={f.message} onChange={set('message')} /></label>
        {err.form && <small role="alert">{err.form}</small>}
        <button className="btn" disabled={busy}>{busy ? 'পাঠানো হচ্ছে…' : 'উত্তর পাঠান'}</button>
      </form>
    </section>
  )
}

export function Wishes() {
  const { site } = useSite()
  const [f, setF] = useState({ name: '', text: '' }); const [err, setErr] = useState(''); const [sent, setSent] = useState(false); const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (f.name.trim().length < 2 || f.text.trim().length < 3) { setErr('নাম ও শুভেচ্ছা বার্তা দুটোই লিখুন।'); return }
    setErr(''); setBusy(true)
    try { await submitWish({ name: f.name.trim(), text: f.text.trim() }); setSent(true) } catch { setErr(NET) }
    setBusy(false)
  }
  return (
    <section className="sec tint" id="wishes">
      <h2>ভালোবাসার চিরকুট</h2><Divider />
      {site.wishes.length > 0 && <div className="wish-list">{site.wishes.map((w, i) => <blockquote key={i}><p>“{w.text}”</p><cite>{w.name}</cite></blockquote>)}</div>}
      {sent ? <p className="lead small">ধন্যবাদ। আপনার বার্তা অনুমোদনের পর এখানে দেখা যাবে।</p> : (
        <form className="form" onSubmit={submit} noValidate>
          <label>আপনার নাম<input value={f.name} maxLength="60" onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label>শুভেচ্ছা বার্তা<textarea rows="3" maxLength="300" value={f.text} onChange={(e) => setF({ ...f, text: e.target.value })} /></label>
          {err && <small role="alert">{err}</small>}
          <button className="btn" disabled={busy}>{busy ? 'পাঠানো হচ্ছে…' : 'বার্তা পাঠান'}</button>
        </form>)}
    </section>
  )
}
