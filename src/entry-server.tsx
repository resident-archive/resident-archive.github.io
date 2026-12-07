import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import { App } from './App'
import { SITE, headHtml, homeHead, notFoundHead, scriptJson, yearHead, type Head } from './lib/head'
import type { PageData, Stats, YearData } from './lib/types'
import { YEARS, loadYear } from './lib/years'

export { fillTemplate } from './lib/template'

// Every year in the cache before rendering, so no page suspends
export const years: YearData[] = await Promise.all(YEARS.map((y) => loadYear(y.year)))

export const playlists = () => years.flatMap((y) => y.playlists)

/** Every page to prerender, by URL; 404.html is what GitHub Pages serves for unknown paths */
export const routes = ['/', ...YEARS.map((y) => `/${y.year}/`), '/404.html']

export function render(url: string, stats: Stats, stars: number): { head: string; app: string; data: string } {
  const year = years.find((y) => url === `/${y.year}/`)
  const head: Head = url === '/' ? homeHead(stats, playlists()) : year ? yearHead(year) : notFoundHead
  const data: PageData = { stats, stars, year }
  const app = renderToString(
    <StaticRouter location={url}>
      <App data={data} />
    </StaticRouter>,
  )
  return { head: headHtml(head), app, data: scriptJson(data) }
}

export function sitemap(): string {
  const updated = years.map((y) => y.updated).sort()
  const urls: [string, string][] = [['/', updated[updated.length - 1]], ...years.map((y): [string, string] => [`/${y.year}/`, y.updated])]
  return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map(([path, day]) => `  <url>\n    <loc>${SITE}${path}</loc>\n    <lastmod>${day}</lastmod>\n  </url>\n`).join('') +
    '</urlset>\n'
}

export function llms(): string {
  return `# RA: Resident Archive

> Every track charted on Resident Advisor (residentadvisor.net) between 2006 and 2021, about 860,000 songs, matched to Spotify and collected in public playlists sorted by year.

Resident Archive is a non-commercial, open-source project by Stéphane Bruckert. A job searches each RA track on Spotify and adds it, only when the artist, title and version match, to the playlist of the year it was first charted. Each song appears only once across all playlists.

Live totals (RA tracks, tracks on Spotify, ratio, last track found): https://s3-eu-west-1.amazonaws.com/resident-archive/ra-stats.json

## Links

- [Website](${SITE}/): live totals and the latest track found
- [Spotify profile](https://open.spotify.com/user/gytnd2mlcbcirc5oxzg4yle98): all playlists
- [Source code](https://github.com/resident-archive/core): the sync job, matcher and data pipeline
- [X / Twitter](https://x.com/ResidentArchive)

## Years

One recap page per year: top artists, breakthrough artists, remix share and random picks.

${years.map((y) => `- [RA: ${y.year} in review](${SITE}/${y.year}/)`).join('\n')}

## Playlists

A full year spans several playlists because Spotify caps a playlist at 11,000 tracks.

${playlists().map((p) => `- [${p.name}](https://open.spotify.com/playlist/${p.id})`).join('\n')}
`
}
