// After `vite build` and the SSR build: write one static HTML file per route into dist/,
// plus sitemap.xml and llms.txt. Totals come from the live ra-stats.json when reachable,
// else from the committed snapshot (src/data/stats.json).
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssr = join(root, 'dist-ssr')

const fetchJson = async (url) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000), headers: { 'user-agent': 'residentarchive.com build' } })
  if (!res.ok) throw new Error(`${url}: ${res.status}`)
  return res.json()
}
const orElse = (promise, fallback, what) =>
  promise.catch((err) => (console.warn(`prerender: ${what} unavailable (${err.message}), using the snapshot`), fallback))

const { render, routes, sitemap, llms } = await import(pathToFileURL(join(ssr, 'entry-server.js')).href)
const snapshot = JSON.parse(await readFile(join(root, 'src/data/stats.json'), 'utf8'))
const stats = await orElse(fetchJson('https://s3-eu-west-1.amazonaws.com/resident-archive/ra-stats.json'), snapshot, 'ra-stats.json')
const stars = await orElse(fetchJson('https://api.github.com/repos/resident-archive/core').then((r) => r.stargazers_count), 18, 'GitHub stars')

// The Latin subset of Source Code Pro is on every page: fetch it with the HTML, not after the CSS
const font = (await readdir(join(dist, 'assets'))).find((f) => /^source-code-pro-latin-wght/.test(f))
const template = (await readFile(join(dist, 'index.html'), 'utf8')).replace(
  '<!--head-->',
  `<!--head-->\n    <link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin>`,
)
for (const url of routes) {
  const { head, app, data } = render(url, stats, stars)
  const html = template.replace('<!--head-->', head).replace('<!--app-->', app).replace('<!--data-->', data)
  const file = url.endsWith('.html') ? join(dist, url) : join(dist, url, 'index.html')
  await mkdir(dirname(file), { recursive: true })
  await writeFile(file, html)
}
await writeFile(join(dist, 'sitemap.xml'), sitemap())
await writeFile(join(dist, 'llms.txt'), llms())
await rm(ssr, { recursive: true, force: true })
console.log(`prerendered ${routes.length} pages, sitemap.xml and llms.txt into dist/`)
