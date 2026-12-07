import type { CSSProperties } from 'react'
import { YEARS } from '../lib/years'
import { YearLink } from './YearLink'

/** Remix share for every year, this one in white; each bar opens its year */
export function RemixChart({ current }: { current: number }) {
  const top = Math.max(...YEARS.map((y) => y.remixShare))
  return (
    <figure className="remix-chart">
      <ol>
        {YEARS.map((y) => (
          <li key={y.year} style={{ '--h': y.remixShare / top } as CSSProperties}>
            <YearLink year={y.year} current={y.year === current} title={`${y.year}: ${y.remixShare.toFixed(1)}% remixes`}>
              <span className="remix-chart__value">{Math.round(y.remixShare)}%</span>
              <span className="remix-chart__bar" aria-hidden="true" />
              <span className="remix-chart__year">
                <span className="remix-chart__century">{String(y.year).slice(0, 2)}</span>{String(y.year).slice(2)}
              </span>
            </YearLink>
          </li>
        ))}
      </ol>
      <figcaption>Share of remixes, edits and dubs per year</figcaption>
    </figure>
  )
}
