import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { defaultSite, mergeSite, coupleOf } from '../data/siteData'
import { fetchContent, fetchWishes } from './api'
import { hasSupabase } from './supabase'

const Ctx = createContext(null)
const CACHE = 'site_cache_v1'
const cached = () => { try { return JSON.parse(localStorage.getItem(CACHE)) } catch { return null } }

export function SiteProvider({ children }) {
  const first = useMemo(() => (hasSupabase ? cached() : null), [])
  const [raw, setRaw] = useState(first ? first.content : null)
  const [wishes, setWishes] = useState(first ? first.wishes : null)
  // ready = we know which content to show (so names never "jump" on the envelope)
  const [ready, setReady] = useState(!hasSupabase || Boolean(first))

  useEffect(() => {
    if (!hasSupabase) return
    let alive = true
    const timer = setTimeout(() => alive && setReady(true), 1800)
    Promise.all([fetchContent().catch(() => null), fetchWishes().catch(() => null)]).then(([c, w]) => {
      if (!alive) return
      if (c) setRaw(c)
      if (w) setWishes(w)
      try { localStorage.setItem(CACHE, JSON.stringify({ content: c || (first && first.content) || null, wishes: w || (first && first.wishes) || null })) } catch { /* ignore */ }
      setReady(true)
    })
    return () => { alive = false; clearTimeout(timer) }
  }, [first])

  const value = useMemo(() => {
    const site = mergeSite(raw)
    if (hasSupabase) site.wishes = wishes || []
    return { site, couple: coupleOf(site), ready }
  }, [raw, wishes, ready])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useSite = () => useContext(Ctx) || { site: defaultSite, couple: coupleOf(defaultSite), ready: true }
