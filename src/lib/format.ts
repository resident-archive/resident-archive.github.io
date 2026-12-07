export const n = (x: number) => x.toLocaleString('en-US')

export const pct = (x: number, digits = 0) => x.toFixed(digits)

/** RA's 'Artist, Artist - Title': titles can contain ' - ', artists don't. */
export function splitName(name: string): { title: string; artists: string } {
  const cut = name.indexOf(' - ')
  return cut > 0 ? { title: name.slice(cut + 3), artists: name.slice(0, cut) } : { title: name, artists: '' }
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 86400], ['month', 30 * 86400], ['week', 7 * 86400],
  ['day', 86400], ['hour', 3600], ['minute', 60],
]
const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })

/** '4 minutes ago', from unix seconds */
export function timeAgo(unix: number, now = Date.now() / 1000): string {
  const seconds = Math.max(0, now - unix)
  for (const [unit, size] of UNITS) {
    if (seconds >= size) return rtf.format(-Math.floor(seconds / size), unit)
  }
  return 'just now'
}

export const spotifyTrack = (id: string) => `https://open.spotify.com/track/${id}`
export const spotifyPlaylist = (id: string) => `https://open.spotify.com/playlist/${id}`
export const SPOTIFY_PROFILE = 'https://open.spotify.com/user/gytnd2mlcbcirc5oxzg4yle98'
