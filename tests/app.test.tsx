import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { expect, it } from 'vitest'
import { App } from '../src/App'
import stats from '../src/data/stats.json'
import type { YearData } from '../src/lib/types'
import { loadYear, seedYear } from '../src/lib/years'

const at = (url: string) =>
  render(
    <MemoryRouter initialEntries={[url]}>
      <App data={{ stats, stars: 18 }} />
    </MemoryRouter>,
  )

it('moves to the next year in the browser, with its title', async () => {
  seedYear(await loadYear(2017))
  at('/2017/')
  fireEvent.click(screen.getAllByRole('link', { name: '2018 ›' })[0])
  expect(await screen.findByRole('heading', { level: 1, name: 'RA: 2018 in review' })).toBeTruthy()
  expect(document.title).toBe('RA: 2018 in review – Resident Archive')
  expect(screen.getByRole('navigation', { name: 'Years in review' }).querySelector('[aria-current]')?.textContent).toBe('2018')
})

it('loads a year it has not seen when landing there by history', async () => {
  at('/2012/')
  expect(await screen.findByRole('heading', { level: 1, name: 'RA: 2012 in review' })).toBeTruthy()
})

it('shows names as text, never as markup', async () => {
  const real = await loadYear(2008)
  const evil: YearData = { ...real, topArtists: [{ name: '<b>Bold</b> & Co', count: 2 }], picks: [{ name: 'X - "Dressed" <To>', spotify: 'sp1' }] }
  seedYear(evil)
  at('/2008/')
  expect(screen.getByText('<b>Bold</b> & Co')).toBeTruthy()
  expect(screen.getByText('"Dressed" <To>')).toBeTruthy()
  expect(document.querySelector('main b')).toBeNull()
  seedYear(real)
})

it('hydrates the prerendered 404 page at any address without a mismatch', async () => {
  const { renderToString } = await import('react-dom/server')
  const { hydrateRoot } = await import('react-dom/client')
  const { StaticRouter } = await import('react-router')
  const { act } = await import('react')
  const data = { stats, stars: 18 }
  const container = document.createElement('div')
  container.innerHTML = renderToString(<StaticRouter location="/404.html"><App data={data} /></StaticRouter>)
  document.body.appendChild(container)
  const errors: unknown[] = []
  await act(async () => {
    hydrateRoot(container, <MemoryRouter initialEntries={['/nope/deeper']}><App data={data} /></MemoryRouter>, {
      onRecoverableError: (e) => errors.push(e),
    })
  })
  expect(errors).toEqual([])
  expect(container.textContent).toContain('/nope/deeper')
  container.remove()
})

it('swaps noindex for a canonical when leaving the not-found page', async () => {
  seedYear(await loadYear(2017))
  document.head.innerHTML = '<meta property="og:type" content="website">' // as prerendered
  at('/nope')
  expect(document.head.querySelector('meta[name="robots"]')).toBeTruthy()
  fireEvent.click(screen.getAllByRole('link', { name: '2017' })[0])
  await screen.findByRole('heading', { level: 1, name: 'RA: 2017 in review' })
  expect(document.head.querySelector('meta[name="robots"]')).toBeNull()
  expect(document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe('https://residentarchive.com/2017/')
  expect(document.head.querySelector('meta[property="og:type"]')?.getAttribute('content')).toBe('article')
})
