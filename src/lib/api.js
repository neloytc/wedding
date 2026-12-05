// Phase 2: data is saved in THIS browser only (localStorage) so every form really works.
// Phase 4 replaces the inside of these functions with Supabase; components stay unchanged.
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

export async function submitRsvp(data) {
  const list = read('rsvp')
  const key = (data.name.trim() + '|' + (data.phone || '').trim()).toLowerCase()
  const i = list.findIndex((r) => r.key === key)
  const row = { ...data, key, at: new Date().toISOString() }
  if (i >= 0) { list[i] = row; write('rsvp', list); return { status: 'updated' } }
  list.push(row); write('rsvp', list); return { status: 'created' }
}
export async function submitWish(data) {
  const list = read('wishes_pending'); list.push({ ...data, at: new Date().toISOString() }); write('wishes_pending', list)
  return { status: 'pending' }
}
