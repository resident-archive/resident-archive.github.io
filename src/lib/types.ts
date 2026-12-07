// Written by core's `make year-pages` (utils/year-pages/recap/export.py)
export type Ranked = { name: string; count: number }
export type Pick = { name: string; spotify: string }
export type Charted = { name: string; spotify: string | null; timesCharted: number }
export type Playlist = { name: string; id: string }

export type YearData = {
  year: number
  total: number
  onSpotify: number
  folded: number // 2021 tracks counted on the 2020 page
  playlists: Playlist[]
  topArtists: Ranked[]
  breakthroughs: Ranked[]
  remixShare: number // percent
  remixShareBefore: number | null
  picks: Pick[]
  mostCharted: Charted[] // 2006–2009 only, like labels and djs
  labels: Ranked[]
  djs: Ranked[]
  updated: string // ISO date the data last changed
}

export type YearSummary = { year: number; total: number; onSpotify: number; remixShare: number }

// https://s3-eu-west-1.amazonaws.com/resident-archive/ra-stats.json, written every
// 15 min by core's functions/to-spotify/ra_sync/store.py
export type Stats = {
  spotify_last_uri: string
  spotify_last_name?: string
  spotify_last_find_time: number
  total_ra_songs: number
  total_spotify_songs: number
  total_playlists: number
  ratio_ra_spotify: number
  spotify_followers?: number
}

// What a prerendered page hands to the browser so hydration renders the same thing
export type PageData = { stats: Stats; stars: number; year?: YearData }
