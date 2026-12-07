import { n } from './format'
import type { Playlist, Stats, YearData } from './types'

export const SITE = 'https://residentarchive.com'
const SITE_NAME = 'RA: Resident Archive'

export type Head = {
  title: string
  description: string
  path: string
  ogTitle: string
  ogType: 'website' | 'article'
  jsonld?: object
  noindex?: boolean
}

const ABOUT = 'Every track charted on Resident Advisor from 2006 to 2021, about 860,000 songs, matched to Spotify and collected in playlists sorted by year.'

export function homeHead(stats: Stats, playlists: Playlist[]): Head {
  return {
    title: 'RA: Resident Archive – 2006-2021 electronic music archive',
    description: `${ABOUT} ${Math.floor(stats.total_spotify_songs / 1000)}k songs in ${stats.total_playlists} playlists.`,
    path: '/',
    ogTitle: SITE_NAME,
    ogType: 'website',
    jsonld: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: SITE_NAME,
          description: 'Every track charted on Resident Advisor from 2006 to 2021, matched to Spotify and collected in playlists sorted by year.',
          inLanguage: 'en', author: { '@type': 'Person', name: 'Stéphane Bruckert' },
          sameAs: ['https://open.spotify.com/user/gytnd2mlcbcirc5oxzg4yle98', 'https://github.com/resident-archive/core', 'https://x.com/ResidentArchive'],
        },
        {
          '@type': 'ItemList', name: 'Resident Archive playlists', numberOfItems: playlists.length,
          itemListElement: playlists.map((p, i) => ({
            '@type': 'ListItem', position: i + 1,
            item: { '@type': 'MusicPlaylist', name: p.name, url: `https://open.spotify.com/playlist/${p.id}` },
          })),
        },
      ],
    },
  }
}

export const yearDescription = (d: YearData) =>
  `${n(d.total)} tracks charted on Resident Advisor in ${d.year}, ${n(d.onSpotify)} on Spotify. ` +
  `Top artists: ${d.topArtists.slice(0, 3).map((a) => a.name).join(', ')}.`

export function yearHead(d: YearData): Head {
  return {
    title: `RA: ${d.year} in review – Resident Archive`,
    description: yearDescription(d),
    path: `/${d.year}/`,
    ogTitle: `RA: ${d.year} in review`,
    ogType: 'article',
    jsonld: {
      '@context': 'https://schema.org', '@type': 'CollectionPage',
      name: `RA: ${d.year} in review`, url: `${SITE}/${d.year}/`, description: yearDescription(d),
      isPartOf: { '@id': `${SITE}/#website` },
      hasPart: d.playlists.map((p) => ({ '@type': 'MusicPlaylist', name: p.name, url: `https://open.spotify.com/playlist/${p.id}` })),
    },
  }
}

export const notFoundHead: Head = {
  title: 'Page not found – Resident Archive',
  description: 'This page is not in the archive.',
  path: '/404.html',
  ogTitle: SITE_NAME,
  ogType: 'website',
  noindex: true,
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** JSON safe inside a <script>: never closes it */
export const scriptJson = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c')

/** The per-page <head> tags, for the prerendered HTML */
export function headHtml(h: Head): string {
  const url = `${SITE}${h.path}`
  return [
    `<title>${esc(h.title)}</title>`,
    `<meta name="description" content="${esc(h.description)}">`,
    h.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(url)}">`,
    `<meta property="og:title" content="${esc(h.ogTitle)}">`,
    `<meta property="og:type" content="${h.ogType}">`,
    `<meta property="og:url" content="${esc(url)}">`,
    `<meta property="og:image" content="${SITE}/images/preview.png">`,
    `<meta property="og:description" content="${esc(h.description)}">`,
    h.jsonld ? `<script type="application/ld+json">${scriptJson(h.jsonld)}</script>` : '',
  ].filter(Boolean).join('\n    ')
}

/** After a client-side navigation: the tags people and tabs see */
export function applyHead(h: Head) {
  document.title = h.title
  const url = `${SITE}${h.path}`
  const set = (selector: string, attr: string, value: string) => document.head.querySelector(selector)?.setAttribute(attr, value)
  set('meta[name="description"]', 'content', h.description)
  set('meta[property="og:title"]', 'content', h.ogTitle)
  set('meta[property="og:type"]', 'content', h.ogType)
  // the 404 page is noindex with no canonical; every other page the reverse
  const robots = document.head.querySelector('meta[name="robots"]')
  let canonical = document.head.querySelector('link[rel="canonical"]')
  if (h.noindex) {
    canonical?.remove()
    if (!robots) document.head.append(Object.assign(document.createElement('meta'), { name: 'robots', content: 'noindex' }))
  } else {
    robots?.remove()
    if (!canonical) document.head.append((canonical = Object.assign(document.createElement('link'), { rel: 'canonical' })))
    canonical.setAttribute('href', url)
  }
  set('meta[property="og:url"]', 'content', url)
  set('meta[property="og:description"]', 'content', h.description)
}
