import { useLayoutEffect, useRef } from 'react'
import { YEARS } from '../lib/years'
import { YearLink } from './YearLink'

const useIsoLayoutEffect = typeof window === 'undefined' ? () => {} : useLayoutEffect

/** The strip of years across the top of every page; on phones it scrolls sideways */
export function YearsBanner({ current }: { current?: number }) {
  const ref = useRef<HTMLElement>(null)
  useIsoLayoutEffect(() => {
    const strip = ref.current
    const here = strip?.querySelector<HTMLElement>('[aria-current]')
    if (strip && here) strip.scrollLeft = here.offsetLeft - (strip.clientWidth - here.offsetWidth) / 2
  }, [current])
  return (
    <nav className="years-banner" aria-label="Years in review" ref={ref}>
      <span className="years-banner__label">Years in review</span>
      {YEARS.map(({ year }) => (
        <YearLink key={year} year={year} current={year === current} />
      ))}
    </nav>
  )
}
