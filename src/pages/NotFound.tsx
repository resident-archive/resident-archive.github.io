import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { notFoundHead } from '../lib/head'
import { useHead } from '../lib/useHead'
import { FIRST, LAST } from '../lib/years'
import { YearLink } from '../components/YearLink'

export function NotFound() {
  useHead(notFoundHead)
  const { pathname } = useLocation()
  // 404.html is prerendered once for every unknown address: show the real one after hydration
  const [shown, setShown] = useState<string | null>(null)
  useEffect(() => setShown(pathname), [pathname])
  return (
    <div className="not-found">
      <h1 tabIndex={-1}>Not in the archive</h1>
      <p>{shown ? <>Nothing lives at <code className="hl hl--ra">{shown}</code>.</> : 'Nothing lives at this address.'}</p>
      <p>
        Try the <Link to="/">homepage</Link> for the live totals, or a year from{' '}
        <YearLink year={FIRST} /> to <YearLink year={LAST} /> in the banner above.
      </p>
    </div>
  )
}
