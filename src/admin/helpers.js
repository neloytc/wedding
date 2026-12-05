// Small helpers used by the Dashboard.
export const setIn = (o, [k, ...rest], v) => {
  const c = Array.isArray(o) ? [...o] : { ...(o || {}) }
  c[k] = rest.length ? setIn(o ? o[k] : undefined, rest, v) : v
  return c
}

// Shrink big phone photos before upload (keeps the site fast). Returns { blob, ext, type, ratio }.
export async function prepareImage(file, max = 1800) {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
    const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight))
    const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k)
    const c = document.createElement('canvas'); c.width = w; c.height = h
    c.getContext('2d').drawImage(img, 0, 0, w, h)
    let type = 'image/webp'
    let blob = await new Promise((r) => c.toBlob(r, type, 0.84))
    if (!blob || blob.type !== 'image/webp') { type = 'image/jpeg'; blob = await new Promise((r) => c.toBlob(r, type, 0.86)) }
    return { blob, type, ext: type === 'image/webp' ? 'webp' : 'jpg', ratio: `${w}/${h}` }
  } finally { URL.revokeObjectURL(url) }
}

export const toCsv = (rows) => '\ufeff' + rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')
export const download = (name, text) => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' })); a.download = name; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
export const when = (iso) => { try { return new Date(iso).toLocaleString('bn-BD', { dateStyle: 'medium', timeStyle: 'short' }) } catch { return '' } }
