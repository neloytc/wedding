import { supabase, hasSupabase } from './supabase'

/* ---------- public site ---------- */
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch { return [] } }
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* private mode */ } }

export async function fetchContent() {
  if (!hasSupabase) return null
  const { data, error } = await supabase.from('site_content').select('data').eq('id', 1).maybeSingle()
  if (error) throw error
  return data ? data.data : null
}

export async function fetchWishes() {
  if (!hasSupabase) return null
  const { data, error } = await supabase.from('wishes').select('name,text').eq('approved', true).order('created_at', { ascending: false }).limit(60)
  if (error) throw error
  return data
}

export async function submitRsvp(d) {
  if (!hasSupabase) { // offline demo: this browser only
    const list = read('rsvp'); const key = (d.name.trim() + '|' + (d.phone || '').trim()).toLowerCase()
    const i = list.findIndex((r) => r.key === key); const row = { ...d, key, at: new Date().toISOString()}
    if (i >= 0) { list[i] = row; write('rsvp', list); return { status: 'updated' } }
    list.push(row); write('rsvp', list); return { status: 'created' }
  }
  const { data, error } = await supabase.rpc('submit_rsvp', {
    p_name: d.name.trim(), p_attending: d.attending, p_side: d.side, p_guests: d.guests,
    p_phone: (d.phone || '').trim(), p_message: (d.message || '').trim(),
  })
  if (error) throw error
  return { status: data }
}

export async function submitWish(d) {
  if (!hasSupabase) { const list = read('wishes_pending'); list.push({ ...d, at: new Date().toISOString() }); write('wishes_pending', list); return { status: 'pending' } }
  const { error } = await supabase.from('wishes').insert({ name: d.name, text: d.text })
  if (error) throw error
  return { status: 'pending' }
}

/* ---------- dashboard (needs a signed-in admin) ---------- */
export async function saveContent(data) {
  const { wishes, ...clean } = data // wishes live in their own table
  const { error } = await supabase.from('site_content').upsert({ id: 1, data: clean, updated_at: new Date().toISOString() })
  if (error) throw error
}
export async function listRsvps() {
  const { data, error } = await supabase.from('rsvps').select('*').order('updated_at', { ascending: false })
  if (error) throw error
  return data
}
export async function deleteRsvp(id) { const { error } = await supabase.from('rsvps').delete().eq('id', id); if (error) throw error }
export async function listWishes() {
  const { data, error } = await supabase.from('wishes').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data
}
export async function setWishApproved(id, approved) { const { error } = await supabase.from('wishes').update({ approved }).eq('id', id); if (error) throw error }
export async function deleteWish(id) { const { error } = await supabase.from('wishes').delete().eq('id', id); if (error) throw error }

export async function uploadMedia(blob, folder, ext, contentType) {
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  const { error } = await supabase.storage.from('media').upload(path, blob, { contentType, cacheControl: '31536000', upsert: false })
  if (error) throw error
  return supabase.storage.from('media').getPublicUrl(path).data.publicUrl
}
