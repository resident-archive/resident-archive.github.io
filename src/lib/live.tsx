import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Stats } from './types'

export const STATS_URL = 'https://s3-eu-west-1.amazonaws.com/resident-archive/ra-stats.json'
export const REPO_API = 'https://api.github.com/repos/resident-archive/core'

type Live = { stats: Stats; stars: number }
const LiveContext = createContext<Live | null>(null)

/** Totals as of the build, refreshed in the browser: the sync job adds tracks every 15 min */
export function LiveProvider({ stats, stars, children }: Live & { children: ReactNode }) {
  const [live, setLive] = useState<Live>({ stats, stars })
  useEffect(() => {
    const json = (url: string) => fetch(url).then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    json(STATS_URL).then((s: Stats) => setLive((l) => ({ ...l, stats: s }))).catch(() => {})
    json(REPO_API).then((r) => setLive((l) => ({ ...l, stars: r.stargazers_count ?? l.stars }))).catch(() => {})
  }, [])
  return <LiveContext.Provider value={live}>{children}</LiveContext.Provider>
}

export function useLive(): Live {
  const live = useContext(LiveContext)
  if (!live) throw new Error('useLive outside LiveProvider')
  return live
}

/** Seconds since epoch, ticking; null until hydrated so the server and first client render agree */
export function useNow(every = 30_000): number | null {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    setNow(Date.now() / 1000)
    const id = setInterval(() => setNow(Date.now() / 1000), every)
    return () => clearInterval(id)
  }, [every])
  return now
}
