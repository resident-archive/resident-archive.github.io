import index from '../data/years/index.json'
import type { YearData, YearSummary } from './types'

export const YEARS: YearSummary[] = index
export const FIRST = YEARS[0].year
export const LAST = YEARS[YEARS.length - 1].year

export const isYear = (value: string | undefined): boolean =>
  !!value && /^\d{4}$/.test(value) && YEARS.some((y) => y.year === Number(value))

// One chunk per year, fetched on hover or click; the page you land on gets its year inline
const chunks = import.meta.glob<YearData>('../data/years/2*.json', { import: 'default' })
const cache = new Map<number, YearData>()

export const seedYear = (data: YearData) => void cache.set(data.year, data)
export const cachedYear = (year: number) => cache.get(year)

export function loadYear(year: number): Promise<YearData> {
  const hit = cache.get(year)
  if (hit) return Promise.resolve(hit)
  const load = chunks[`../data/years/${year}.json`]
  if (!load) return Promise.reject(new Error(`no data for ${year}`))
  return load().then((data) => (seedYear(data), data))
}

export const neighbours = (year: number) => {
  const i = YEARS.findIndex((y) => y.year === year)
  return { prev: YEARS[i - 1]?.year, next: YEARS[i + 1]?.year }
}
