import { expect, it } from 'vitest'
import { headHtml, scriptJson, yearDescription, type Head } from '../src/lib/head'
import type { YearData } from '../src/lib/types'

it('escapes text and keeps JSON-LD from closing its script', () => {
  const head: Head = {
    title: 'A <b>"bold"</b> & co', description: 'x', path: '/2008/', ogTitle: 't', ogType: 'article',
    jsonld: { name: '</script><script>alert(1)</script>' },
  }
  const html = headHtml(head)
  expect(html).toContain('<title>A &lt;b&gt;&quot;bold&quot;&lt;/b&gt; &amp; co</title>')
  expect(html).toContain('<link rel="canonical" href="https://residentarchive.com/2008/">')
  expect(html).not.toContain('</script><script>')
  expect(JSON.parse(scriptJson({ a: '</script>' }))).toEqual({ a: '</script>' })
})

it('marks the 404 page noindex instead of giving it a canonical', () => {
  const html = headHtml({ title: 't', description: 'd', path: '/404.html', ogTitle: 't', ogType: 'website', noindex: true })
  expect(html).toContain('<meta name="robots" content="noindex">')
  expect(html).not.toContain('canonical')
})

it('describes a year with its totals and top three artists', () => {
  const d = { year: 2014, total: 72973, onSpotify: 31854, topArtists: [{ name: 'A', count: 3 }, { name: 'B', count: 2 }, { name: 'C', count: 1 }, { name: 'D', count: 1 }] } as YearData
  expect(yearDescription(d)).toBe('72,973 tracks charted on Resident Advisor in 2014, 31,854 on Spotify. Top artists: A, B, C.')
})
