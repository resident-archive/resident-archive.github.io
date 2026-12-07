import { describe, expect, it } from 'vitest'
import stats from '../src/data/stats.json'
import { llms, render, routes, sitemap } from '../src/entry-server'

const page = (url: string) => render(url, stats, 18)

describe('prerendered pages', () => {
  it('lists the homepage, the 15 years and the 404 page', () => {
    expect(routes).toEqual(['/', ...Array.from({ length: 15 }, (_, i) => `/${2006 + i}/`), '/404.html'])
  })

  it('renders a year with its head, banner, pager and sections', () => {
    const { head, app, data } = page('/2017/')
    expect(head).toContain('<title>RA: 2017 in review – Resident Archive</title>')
    expect(head).toContain('href="https://residentarchive.com/2017/"')
    expect(app).toContain('<h1 tabindex="-1">RA: 2017 in review</h1>')
    expect(app).toMatch(/<a aria-current="page" href="\/2017\/"[^>]*>2017<\/a>/)
    expect(app).toContain('href="/2016/"')
    expect(app).toContain('href="/2018/"')
    expect(app).toContain('Breakthrough artists')
    expect(app).toContain('https://open.spotify.com/playlist/39U3bINpsZdekqxHcto2N7')
    expect(app).not.toContain('Most charted tracks') // 2006–2009 only
    expect(JSON.parse(data).year.year).toBe(2017)
  })

  it('gives 2006 no previous year and no breakthroughs, but the RA chart extras', () => {
    const { app } = page('/2006/')
    expect(app).not.toContain('href="/2005/"')
    expect(app).not.toContain('Breakthrough artists')
    expect(app).toContain('Most charted tracks')
    expect(app).toContain('Top labels')
    expect(app).toContain('DJs who charted the most')
  })

  it('counts early 2021 on the 2020 page and ends the pager at home', () => {
    const { app } = page('/2020/')
    expect(app).toContain('charted in early 2021')
    expect(app).toContain('RA: 2021')
    expect(app).not.toContain('href="/2021/"')
  })

  it('renders the homepage with build-time totals and every year', () => {
    const { head, app, data } = page('/')
    expect(head).toContain('"@type":"ItemList"')
    expect(head).toContain('"numberOfItems":47')
    expect(app).toContain('861,704')
    expect(app).toContain('(46.95% ')
    expect(app.match(/class="years-list__row"/g)).toHaveLength(15)
    expect(JSON.parse(data).year).toBeUndefined()
  })

  it('renders the 404 page unindexed', () => {
    const { head, app } = page('/404.html')
    expect(head).toContain('noindex')
    expect(app).toContain('Not in the archive')
  })

  it('treats a year outside the archive as not found', () => {
    expect(page('/1999/').app).toContain('Not in the archive')
  })
})

it('dates each sitemap entry by its data', () => {
  const xml = sitemap()
  expect(xml.match(/<url>/g)).toHaveLength(16)
  expect(xml).toMatch(/<loc>https:\/\/residentarchive.com\/2017\/<\/loc>\n {4}<lastmod>\d{4}-\d\d-\d\d<\/lastmod>/)
})

it('lists every year and playlist in llms.txt', () => {
  const text = llms()
  expect(text).toContain('- [RA: 2006 in review](https://residentarchive.com/2006/)')
  expect(text.match(/open\.spotify\.com\/playlist\//g)).toHaveLength(47)
  expect(text.indexOf('## Years')).toBeLessThan(text.indexOf('## Playlists'))
})

it('fills the template literally, even with $ patterns in names', async () => {
  const { fillTemplate } = await import('../src/entry-server')
  const html = fillTemplate('<head><!--head--></head><div><!--app--></div><script><!--data--></script>', {
    head: '<title>$&</title>', app: "Money $$ $' $`", data: '{"a":"$$"}',
  })
  expect(html).toBe('<head><title>$&</title></head><div>Money $$ $\' $`</div><script>{"a":"$$"}</script>')
})
