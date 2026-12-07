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
