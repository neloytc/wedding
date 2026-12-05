import { useCallback, useEffect, useMemo, useState } from 'react'
import './admin.css'
import { supabase, hasSupabase } from '../lib/supabase'
import { mergeSite } from '../data/siteData'
import * as api from '../lib/api'
import { setIn, prepareImage, toCsv, download, when } from './helpers'

/* ------------------------------------------------------------------ */
/*  Entry: setup help → login → dashboard                              */
/* ------------------------------------------------------------------ */
export default function Admin() {
  useEffect(() => {
    document.title = 'ড্যাশবোর্ড'
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.appendChild(m)
    return () => m.remove()
  }, [])
  return <div className="adm">{hasSupabase ? <Gate /> : <Setup />}</div>
}

function Setup() {
  return (
    <div className="adm-auth"><div className="adm-box">
      <h1>সংযোগ বাকি আছে</h1>
      <p>ড্যাশবোর্ড চালাতে Supabase-এর দুটি মান Vercel-এ যোগ করতে হবে:</p>
      <pre>VITE_SUPABASE_URL{'\n'}VITE_SUPABASE_ANON_KEY</pre>
      <p>Vercel → Project → Settings → Environment Variables-এ দিয়ে আবার Deploy করুন। ধাপগুলো README ফাইলে লেখা আছে।</p>
    </div></div>
  )
}

function Gate() {
  const [session, setSession] = useState(undefined)
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  if (session === undefined) return <div className="adm-auth"><p>লোড হচ্ছে…</p></div>
  return session ? <Dashboard user={session.user} /> : <Login />
}

function Login() {
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const go = async (e) => {
    e.preventDefault(); setBusy(true); setErr('')
    const { error } = await supabase.auth.signInWithPassword({ email: f.email.trim(), password: f.password })
    if (error) setErr('ইমেইল বা পাসওয়ার্ড মেলেনি।')
    setBusy(false)
  }
  return (
    <div className="adm-auth"><form className="adm-box" onSubmit={go}>
      <h1>ড্যাশবোর্ডে প্রবেশ</h1>
      <label>ইমেইল<input type="email" autoComplete="username" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
      <label>পাসওয়ার্ড<input type="password" autoComplete="current-password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
      {err && <p className="adm-err" role="alert">{err}</p>}
      <button className="adm-btn primary" disabled={busy}>{busy ? 'যাচাই হচ্ছে…' : 'প্রবেশ করুন'}</button>
    </form></div>
  )
}

/* ------------------------------------------------------------------ */
/*  Dashboard shell                                                    */
/* ------------------------------------------------------------------ */
const TABS = [['rsvp', 'অতিথির উত্তর'], ['content', 'কনটেন্ট'], ['gallery', 'ছবি'], ['music', 'গান'], ['motion', 'স্ক্রল'], ['wishes', 'শুভেচ্ছা']]

function Dashboard({ user }) {
  const [tab, setTab] = useState('rsvp')
  const [draft, setDraft] = useState(null)
  const [saved, setSaved] = useState('')
  const [saving, setSaving] = useState(false)
  const [note, setNote] = useState(null)

  const flash = useCallback((type, msg) => { setNote({ type, msg }); setTimeout(() => setNote(null), 4500) }, [])
  useEffect(() => {
    api.fetchContent().then((r) => { const m = mergeSite(r); delete m.wishes; setDraft(m); setSaved(JSON.stringify(m)) })
      .catch(() => flash('err', 'কনটেন্ট লোড করা যায়নি। পাতা রিফ্রেশ করুন।'))
  }, [flash])

  const dirty = draft && JSON.stringify(draft) !== saved
  useEffect(() => {
    const h = (e) => { if (dirty) { e.preventDefault(); e.returnValue = '' } }
    window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const set = useCallback((path, v) => setDraft((d) => setIn(d, path, v)), [])
  const save = async () => {
    setSaving(true)
    try { await api.saveContent(draft); setSaved(JSON.stringify(draft)); flash('ok', 'সংরক্ষণ হয়েছে। সাইটে নতুন কনটেন্ট দেখা যাবে।') }
    catch (e) { flash('err', 'সংরক্ষণ হয়নি: ' + (e.message || 'আবার চেষ্টা করুন')) }
    setSaving(false)
  }

  return (
    <>
      <header className="adm-top">
        <div className="adm-brand"><b>{draft ? draft.groom.name : ''} ও {draft ? draft.bride.name : ''}</b><span>বিয়ের ড্যাশবোর্ড</span></div>
        <div className="adm-actions">
          <a className="adm-btn" href="/" target="_blank" rel="noopener noreferrer">সাইট দেখুন</a>
          <button className="adm-btn primary" onClick={save} disabled={!dirty || saving}>{saving ? 'সংরক্ষণ হচ্ছে…' : dirty ? 'পরিবর্তন সংরক্ষণ করুন' : 'সংরক্ষিত'}</button>
          <button className="adm-btn" onClick={() => supabase.auth.signOut()} title={user.email}>বের হোন</button>
        </div>
        <nav className="adm-tabs" role="tablist">
          {TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </nav>
      </header>
      {note && <div className={'adm-note ' + note.type} role="status">{note.msg}</div>}
      <main className="adm-main">
        {tab === 'rsvp' && <RsvpTab flash={flash} />}
        {tab === 'wishes' && <WishesTab flash={flash} />}
        {!draft && tab !== 'rsvp' && tab !== 'wishes' && <p>লোড হচ্ছে…</p>}
        {draft && tab === 'content' && <ContentTab d={draft} set={set} />}
        {draft && tab === 'gallery' && <GalleryTab d={draft} set={set} flash={flash} />}
        {draft && tab === 'music' && <MusicTab d={draft} set={set} flash={flash} />}
        {draft && tab === 'motion' && <MotionTab d={draft} set={set} />}
      </main>
      {dirty && <p className="adm-dirty">অসংরক্ষিত পরিবর্তন আছে — উপরের “পরিবর্তন সংরক্ষণ করুন” চাপুন।</p>}
    </>
  )
}

/* ------------------------------------------------------------------ */
/*  Small form pieces                                                  */
/* ------------------------------------------------------------------ */
function Field({ label, value, onChange, type = 'text', area, rows = 3, hint, wide, ...rest }) {
  return (
    <label className={'adm-f' + (wide ? ' wide' : '')}>{label}
      {area ? <textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />
        : <input type={type} value={value ?? ''} onChange={(e) => onChange(e.target.value)} {...rest} />}
      {hint && <small>{hint}</small>}
    </label>
  )
}
function Section({ title, children, open }) { return <details className="adm-sec" open={open}><summary>{title}</summary><div className="adm-grid">{children}</div></details> }

function ListEditor({ items, onChange, blank, render, addLabel, itemName }) {
  const move = (i, d) => { const a = [...items]; const j = i + d; if (j < 0 || j >= a.length) return;[a[i], a[j]] = [a[j], a[i]]; onChange(a) }
  return (
    <div className="adm-list">
      {items.length === 0 && <p className="adm-empty">এখনো কিছু যোগ করা হয়নি।</p>}
      {items.map((it, i) => (
        <div className="adm-item" key={it.id ?? i}>
          <div className="adm-item-head">
            <b>{itemName} {i + 1}</b>
            <span>
              <button type="button" className="adm-ico" onClick={() => move(i, -1)} disabled={i === 0} aria-label="উপরে নিন">↑</button>
              <button type="button" className="adm-ico" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="নিচে নিন">↓</button>
              <button type="button" className="adm-ico danger" onClick={() => onChange(items.filter((_, k) => k !== i))} aria-label="মুছুন">মুছুন</button>
            </span>
          </div>
          <div className="adm-grid">{render(it, (k, v) => onChange(items.map((x, n) => (n === i ? { ...x, [k]: v } : x))))}</div>
        </div>
      ))}
      <button type="button" className="adm-btn" onClick={() => onChange([...items, blank()])}>+ {addLabel}</button>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Content                                                            */
/* ------------------------------------------------------------------ */
function ContentTab({ d, set }) {
  return (
    <div className="adm-stack">
      <p className="adm-lead">যা বদলাবেন, নিচে লিখে ওপরের “পরিবর্তন সংরক্ষণ করুন” চাপুন। সাইটে সঙ্গে সঙ্গে নতুন লেখা দেখা যাবে।</p>
      <Section title="বর ও কনে" open>
        <Field label="বরের নাম (সংক্ষেপে)" value={d.groom.name} onChange={(v) => set(['groom', 'name'], v)} />
        <Field label="বরের পূর্ণ নাম" value={d.groom.full} onChange={(v) => set(['groom', 'full'], v)} />
        <Field label="বরের পিতা" value={d.groom.father} onChange={(v) => set(['groom', 'father'], v)} />
        <Field label="বরের মাতা" value={d.groom.mother} onChange={(v) => set(['groom', 'mother'], v)} />
        <Field label="কনের নাম (সংক্ষেপে)" value={d.bride.name} onChange={(v) => set(['bride', 'name'], v)} />
        <Field label="কনের পূর্ণ নাম" value={d.bride.full} onChange={(v) => set(['bride', 'full'], v)} />
        <Field label="কনের পিতা" value={d.bride.father} onChange={(v) => set(['bride', 'father'], v)} />
        <Field label="কনের মাতা" value={d.bride.mother} onChange={(v) => set(['bride', 'mother'], v)} />
        <label className="adm-check wide"><input type="checkbox" checked={!!d.brideFirst} onChange={(e) => set(['brideFirst'], e.target.checked)} />সব জায়গায় কনের নাম আগে লিখুন</label>
      </Section>
      <Section title="বিয়ের দিন ও শিরোনাম">
        <Field label="বিয়ের তারিখ ও সময়" type="datetime-local" value={d.weddingDate} onChange={(v) => set(['weddingDate'], v)} hint="কাউন্টডাউন ও প্রথম পাতার তারিখ এখান থেকে আসে।" />
        <Field label="প্রথম পাতার বাক্য" value={d.headline} onChange={(v) => set(['headline'], v)} />
      </Section>
      <Section title="আমন্ত্রণ চিঠি">
        <Field label="সম্বোধন" value={d.invitation.greeting} onChange={(v) => set(['invitation', 'greeting'], v)} />
        <Field label="চিঠির লেখা" area rows={6} value={d.invitation.body} onChange={(v) => set(['invitation', 'body'], v)} wide />
      </Section>
      <Section title="আশীর্বাদ ও প্রার্থনা">
        <Field label="শিরোনাম" value={d.blessing.title} onChange={(v) => set(['blessing', 'title'], v)} />
        <Field label="উদ্ধৃতির সূত্র" value={d.blessing.reference} onChange={(v) => set(['blessing', 'reference'], v)} />
        <Field label="লেখা" area rows={4} value={d.blessing.text} onChange={(v) => set(['blessing', 'text'], v)} />
      </Section>
      <Section title="অনুষ্ঠান (গায়ে হলুদ, বিয়ে, বৌভাত…)">
        <ListEditor itemName="অনুষ্ঠান" addLabel="অনুষ্ঠান যোগ করুন" items={d.events} onChange={(v) => set(['events'], v)}
          blank={() => ({ id: Date.now(), name: '', start: d.weddingDate, venue: '', address: '', hours: 3 })}
          render={(e, up) => (<>
            <Field label="অনুষ্ঠানের নাম" value={e.name} onChange={(v) => up('name', v)} />
            <Field label="শুরুর তারিখ ও সময়" type="datetime-local" value={e.start} onChange={(v) => up('start', v)} />
            <Field label="স্থানের নাম" value={e.venue} onChange={(v) => up('venue', v)} />
            <Field label="ঠিকানা" value={e.address} onChange={(v) => up('address', v)} />
            <Field label="কত ঘণ্টা চলবে" type="number" min="1" max="24" value={e.hours} onChange={(v) => up('hours', Number(v))} />
            <Field label="গুগল ম্যাপের লিংক (ইচ্ছাধীন)" value={e.mapUrl} onChange={(v) => up('mapUrl', v)} placeholder="https://maps.app.goo.gl/…" />
          </>)} />
      </Section>
      <Section title="বিয়ের দিনের কর্মসূচি">
        <ListEditor itemName="ধাপ" addLabel="ধাপ যোগ করুন" items={d.schedule} onChange={(v) => set(['schedule'], v)} blank={() => ({ time: '', title: '' })}
          render={(s, up) => (<>
            <Field label="সময় (যেমন: সকাল ১১:০০)" value={s.time} onChange={(v) => up('time', v)} />
            <Field label="কী হবে" value={s.title} onChange={(v) => up('title', v)} />
          </>)} />
      </Section>
      <Section title="উপহার বিষয়ক বার্তা">
        <Field label="বার্তা" area value={d.gift} onChange={(v) => set(['gift'], v)} />
      </Section>
      <Section title="যোগাযোগ">
        <ListEditor itemName="যোগাযোগ" addLabel="যোগাযোগ যোগ করুন" items={d.contacts} onChange={(v) => set(['contacts'], v)} blank={() => ({ side: '', name: '', phone: '' })}
          render={(c, up) => (<>
            <Field label="কোন পক্ষ" value={c.side} onChange={(v) => up('side', v)} />
            <Field label="নাম" value={c.name} onChange={(v) => up('name', v)} />
            <Field label="ফোন নম্বর" type="tel" value={c.phone} onChange={(v) => up('phone', v)} />
          </>)} />
      </Section>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Gallery                                                            */
/* ------------------------------------------------------------------ */
function GalleryTab({ d, set, flash }) {
  const [busy, setBusy] = useState('')
  const items = d.gallery
  const hasSample = items.some((g) => !g.src)
  const onFiles = async (e) => {
    const files = [...e.target.files]; e.target.value = ''
    if (!files.length) return
    const added = []
    try {
      for (let i = 0; i < files.length; i++) {
        setBusy(`আপলোড হচ্ছে… (${i + 1}/${files.length})`)
        const p = await prepareImage(files[i])
        const src = await api.uploadMedia(p.blob, 'gallery', p.ext, p.type)
        added.push({ id: Date.now() + i, cat: 'ছবি', cap: '', ratio: p.ratio, src })
      }
      set(['gallery'], [...items, ...added])
      flash('ok', `${added.length}টি ছবি যোগ হয়েছে। “পরিবর্তন সংরক্ষণ করুন” চাপলে সাইটে দেখা যাবে।`)
    } catch (err) {
      if (added.length) set(['gallery'], [...items, ...added])
      flash('err', 'ছবি আপলোড হয়নি: ' + (err.message || 'আবার চেষ্টা করুন'))
    }
    setBusy('')
  }
  const move = (i, dir) => { const a = [...items]; const j = i + dir; if (j < 0 || j >= a.length) return;[a[i], a[j]] = [a[j], a[i]]; set(['gallery'], a) }
  return (
    <div className="adm-stack">
      <p className="adm-lead">ছবি যেভাবে সাজানো থাকবে সাইটেও সেই ক্রমে দেখা যাবে। বড় ছবি নিজে থেকেই ছোট করে আপলোড হয়।</p>
      <div className="adm-bar">
        <label className="adm-btn primary adm-file">{busy || '+ ছবি আপলোড করুন'}<input type="file" accept="image/*" multiple onChange={onFiles} disabled={!!busy} /></label>
        {hasSample && <button className="adm-btn" onClick={() => set(['gallery'], items.filter((g) => g.src))}>নমুনা ঘরগুলো সরান</button>}
      </div>
      {items.length === 0 && <p className="adm-empty">এখনো কোনো ছবি নেই।</p>}
      <div className="adm-photos">
        {items.map((g, i) => (
          <figure key={g.id ?? i} className="adm-photo">
            {g.src ? <img src={g.src} alt="" loading="lazy" /> : <div className="adm-ph">নমুনা ঘর</div>}
            <input value={g.cap ?? ''} placeholder="ক্যাপশন" onChange={(e) => set(['gallery', i, 'cap'], e.target.value)} aria-label="ক্যাপশন" />
            <div className="adm-photo-btns">
              <button className="adm-ico" onClick={() => move(i, -1)} disabled={i === 0} aria-label="আগে নিন">←</button>
              <button className="adm-ico" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="পরে নিন">→</button>
              <button className="adm-ico danger" onClick={() => set(['gallery'], items.filter((_, k) => k !== i))}>মুছুন</button>
            </div>
          </figure>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Music                                                              */
/* ------------------------------------------------------------------ */
function MusicTab({ d, set, flash }) {
  const [busy, setBusy] = useState(false)
  const onFile = async (e) => {
    const f = e.target.files[0]; e.target.value = ''
    if (!f) return
    if (f.size > 24 * 1024 * 1024) { flash('err', 'ফাইল ২৪ MB-এর বেশি। ছোট MP3 দিন।'); return }
    setBusy(true)
    try {
      const ext = (f.name.split('.').pop() || 'mp3').toLowerCase()
      const url = await api.uploadMedia(f, 'music', ext, f.type || 'audio/mpeg')
      set(['musicUrl'], url); flash('ok', 'গান আপলোড হয়েছে। “পরিবর্তন সংরক্ষণ করুন” চাপুন।')
    } catch (err) { flash('err', 'গান আপলোড হয়নি: ' + (err.message || 'আবার চেষ্টা করুন')) }
    setBusy(false)
  }
  return (
    <div className="adm-stack">
      <p className="adm-lead">খাম খোলার পর থেকে এই গান শুরু হবে। অতিথির স্ক্রিনের নিচে ডানে একটি স্পিকার বাটন থাকবে — চাপলে মিউট/আনমিউট হবে।</p>
      <div className="adm-bar">
        <label className="adm-btn primary adm-file">{busy ? 'আপলোড হচ্ছে…' : '+ MP3 আপলোড করুন'}<input type="file" accept="audio/*" onChange={onFile} disabled={busy} /></label>
        {d.musicUrl && <button className="adm-btn" onClick={() => set(['musicUrl'], '')}>গান সরান</button>}
      </div>
      {d.musicUrl ? <audio className="adm-audio" controls src={d.musicUrl} preload="metadata" /> : <p className="adm-empty">গান না দিলে সাইটে স্পিকার বাটন দেখা যাবে না।</p>}
      <Field label="অথবা গানের লিংক বসান" value={d.musicUrl} onChange={(v) => set(['musicUrl'], v.trim())} placeholder="https://…/song.mp3" hint="সরাসরি .mp3 ফাইলের লিংক হতে হবে (YouTube লিংক চলবে না)।" />
      <label className="adm-f">শব্দের মাত্রা: {Math.round((d.musicVolume ?? 0.6) * 100)}%
        <input type="range" min="0" max="100" value={Math.round((d.musicVolume ?? 0.6) * 100)} onChange={(e) => set(['musicVolume'], Number(e.target.value) / 100)} />
        <small>আপনার ফোনে গানের শব্দ এই মাত্রা মানে না (iPhone নিজের ভলিউম বাটন দিয়ে চলে)।</small>
      </label>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Auto-scroll                                                        */
/* ------------------------------------------------------------------ */
const speedWord = (v) => (v <= 35 ? 'খুব ধীর' : v <= 75 ? 'ধীর' : v <= 120 ? 'মাঝারি' : v <= 170 ? 'দ্রুত' : 'খুব দ্রুত')
function MotionTab({ d, set }) {
  const speed = Number(d.scrollSpeed) > 0 ? Number(d.scrollSpeed) : 60
  const on = d.autoScroll !== false
  return (
    <div className="adm-stack">
      <p className="adm-lead">খাম খোলার ৪ সেকেন্ড পর (বর গাড়িতে ওঠার পর) সাইট নিজে নিজে নিচে স্ক্রল করতে শুরু করে। অতিথি স্ক্রল করলে সেটি থেমে যায়, আর অতিথি ২ সেকেন্ড থামলে আবার চলতে শুরু করে।</p>
      <label className="adm-check wide"><input type="checkbox" checked={on} onChange={(e) => set(['autoScroll'], e.target.checked)} />অটো স্ক্রল চালু থাকুক</label>
      <label className="adm-f">স্ক্রলের গতি: {speed} — {speedWord(speed)}
        <input type="range" min="10" max="200" step="5" value={speed} disabled={!on} onChange={(e) => set(['scrollSpeed'], Number(e.target.value))} />
        <small>বাঁ দিকে টানলে ধীরে, ডান দিকে টানলে দ্রুত স্ক্রল হবে। (সংখ্যাটি প্রতি সেকেন্ডে কত পিক্সেল নামবে তার হিসাব; সাধারণত ৪০–৮০ ভালো।)</small>
      </label>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  RSVP answers                                                       */
/* ------------------------------------------------------------------ */
function RsvpTab({ flash }) {
  const [rows, setRows] = useState(null)
  const [q, setQ] = useState(''); const [fa, setFa] = useState('all'); const [fs, setFs] = useState('all')
  const load = useCallback(() => api.listRsvps().then(setRows).catch(() => flash('err', 'উত্তর লোড করা যায়নি।')), [flash])
  useEffect(() => { load() }, [load])

  const stats = useMemo(() => {
    const r = rows || []; const yes = r.filter((x) => x.attending === 'yes')
    const sum = (a) => a.reduce((n, x) => n + x.guests, 0)
    return { total: r.length, yes: yes.length, no: r.length - yes.length, guests: sum(yes), bride: sum(yes.filter((x) => x.side === 'bride')), groom: sum(yes.filter((x) => x.side === 'groom')) }
  }, [rows])
  const shown = useMemo(() => (rows || []).filter((x) =>
    (fa === 'all' || x.attending === fa) && (fs === 'all' || x.side === fs) &&
    (!q.trim() || (x.name + ' ' + (x.phone || '')).toLowerCase().includes(q.trim().toLowerCase()))), [rows, q, fa, fs])

  const del = async (r) => {
    if (!window.confirm(`“${r.name}”-এর উত্তর মুছে ফেলবেন?`)) return
    try { await api.deleteRsvp(r.id); setRows((x) => x.filter((i) => i.id !== r.id)) } catch { flash('err', 'মোছা যায়নি।') }
  }
  const csv = () => download('rsvp.csv', toCsv([['নাম', 'ফোন', 'পক্ষ', 'উত্তর', 'অতিথি', 'বার্তা', 'সময়'],
    ...shown.map((r) => [r.name, r.phone, r.side === 'bride' ? 'কনের পক্ষ' : 'বরের পক্ষ', r.attending === 'yes' ? 'আসছেন' : 'আসছেন না', r.guests, r.message, r.updated_at])]))

  if (!rows) return <p>লোড হচ্ছে…</p>
  return (
    <div className="adm-stack">
      <div className="adm-stats">
        <div><b>{stats.guests}</b><span>মোট অতিথি আসছেন</span></div>
        <div><b>{stats.yes}</b><span>আসছেন (উত্তর)</span></div>
        <div><b>{stats.no}</b><span>আসছেন না</span></div>
        <div><b>{stats.bride}</b><span>কনের পক্ষ</span></div>
        <div><b>{stats.groom}</b><span>বরের পক্ষ</span></div>
      </div>
      <div className="adm-bar">
        <input className="adm-search" placeholder="নাম বা ফোন খুঁজুন" value={q} onChange={(e) => setQ(e.target.value)} aria-label="খুঁজুন" />
        <select value={fa} onChange={(e) => setFa(e.target.value)} aria-label="উত্তর"><option value="all">সব উত্তর</option><option value="yes">আসছেন</option><option value="no">আসছেন না</option></select>
        <select value={fs} onChange={(e) => setFs(e.target.value)} aria-label="পক্ষ"><option value="all">দুই পক্ষ</option><option value="bride">কনের পক্ষ</option><option value="groom">বরের পক্ষ</option></select>
        <button className="adm-btn" onClick={load}>রিফ্রেশ</button>
        <button className="adm-btn" onClick={csv} disabled={!shown.length}>Excel/CSV নামান</button>
      </div>
      {shown.length === 0 ? <p className="adm-empty">{rows.length ? 'এই ফিল্টারে কেউ নেই।' : 'এখনো কেউ উত্তর পাঠায়নি।'}</p> : (
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead><tr><th>নাম</th><th>উত্তর</th><th>পক্ষ</th><th>অতিথি</th><th>ফোন</th><th>বার্তা</th><th>সময়</th><th /></tr></thead>
            <tbody>{shown.map((r) => (
              <tr key={r.id}>
                <td data-l="নাম"><b>{r.name}</b></td>
                <td data-l="উত্তর"><span className={'pill ' + r.attending}>{r.attending === 'yes' ? 'আসছেন' : 'আসছেন না'}</span></td>
                <td data-l="পক্ষ">{r.side === 'bride' ? 'কনের' : 'বরের'}</td>
                <td data-l="অতিথি">{r.guests || '–'}</td>
                <td data-l="ফোন">{r.phone ? <a href={`tel:${r.phone}`}>{r.phone}</a> : '–'}</td>
                <td data-l="বার্তা" className="msg">{r.message || '–'}</td>
                <td data-l="সময়">{when(r.updated_at)}</td>
                <td><button className="adm-ico danger" onClick={() => del(r)}>মুছুন</button></td>
              </tr>))}</tbody>
          </table>
        </div>)}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Wishes                                                             */
/* ------------------------------------------------------------------ */
function WishesTab({ flash }) {
  const [rows, setRows] = useState(null)
  useEffect(() => { api.listWishes().then(setRows).catch(() => flash('err', 'শুভেচ্ছা লোড করা যায়নি।')) }, [flash])
  if (!rows) return <p>লোড হচ্ছে…</p>
  const toggle = async (w) => { try { await api.setWishApproved(w.id, !w.approved); setRows(rows.map((x) => (x.id === w.id ? { ...x, approved: !w.approved } : x))) } catch { flash('err', 'বদলানো যায়নি।') } }
  const del = async (w) => { if (!window.confirm('এই বার্তা মুছে ফেলবেন?')) return; try { await api.deleteWish(w.id); setRows(rows.filter((x) => x.id !== w.id)) } catch { flash('err', 'মোছা যায়নি।') } }
  const pending = rows.filter((w) => !w.approved), live = rows.filter((w) => w.approved)
  const Card = ({ w }) => (
    <blockquote className="adm-wish"><p>“{w.text}”</p><cite>{w.name} · {when(w.created_at)}</cite>
      <div><button className={'adm-btn' + (w.approved ? '' : ' primary')} onClick={() => toggle(w)}>{w.approved ? 'সাইট থেকে সরান' : 'সাইটে দেখান'}</button> <button className="adm-ico danger" onClick={() => del(w)}>মুছুন</button></div>
    </blockquote>)
  return (
    <div className="adm-stack">
      <p className="adm-lead">অতিথির পাঠানো বার্তা আপনি “সাইটে দেখান” না চাপা পর্যন্ত প্রকাশ হয় না।</p>
      <h2>অনুমোদনের অপেক্ষায় ({pending.length})</h2>
      {pending.length ? pending.map((w) => <Card key={w.id} w={w} />) : <p className="adm-empty">নতুন কোনো বার্তা নেই।</p>}
      <h2>সাইটে দেখানো হচ্ছে ({live.length})</h2>
      {live.length ? live.map((w) => <Card key={w.id} w={w} />) : <p className="adm-empty">এখনো কোনো বার্তা প্রকাশ করা হয়নি।</p>}
    </div>
  )
}
