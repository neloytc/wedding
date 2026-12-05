const BN = ['০','১','২','৩','৪','৫','৬','৭','৮','৯']
export const toBn = (n) => String(n).replace(/\d/g, (d) => BN[d])
const fmt = (opts) => new Intl.DateTimeFormat('bn-BD', opts)
export const fullDate = (iso) => fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso))
export const dayMonth = (iso) => fmt({ weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(iso))
export const timeOnly = (iso) => fmt({ hour: 'numeric', minute: '2-digit', hour12: true }).format(new Date(iso))
export const dateParts = (iso) => { const d = new Date(iso); return { weekday: fmt({ weekday: 'long' }).format(d), dayMonth: fmt({ day: 'numeric', month: 'long' }).format(d), year: fmt({ year: 'numeric' }).format(d) } }
export const timeBn = (iso) => {
  const d = new Date(iso), h = d.getHours(), m = d.getMinutes()
  const part = h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 15 ? 'দুপুর' : h < 17 ? 'বিকেল' : h < 19 ? 'সন্ধ্যা' : 'রাত'
  return `${part} ${toBn(h % 12 || 12)}${m ? ':' + toBn(String(m).padStart(2, '0')) : ''} টা`
}
const pad = (n) => String(n).padStart(2, '0')
const utc = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`
export const calendarLink = (ev) => {
  const s = new Date(ev.start); const e = new Date(s.getTime() + (ev.hours || 3) * 3600e3)
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(ev.name)}&dates=${utc(s)}/${utc(e)}&location=${encodeURIComponent(ev.venue + ', ' + ev.address)}`
}
export const mapsLink = (ev) => ev.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.venue + ' ' + ev.address)}`
