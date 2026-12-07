import { Link, useLocation } from 'react-router'
import { notFoundHead } from '../lib/head'
import { useHead } from '../lib/useHead'
import { FIRST, LAST } from '../lib/years'
import { YearLink } from '../components/YearLink'

export function NotFound() {
  useHead(notFoundHead)
  const { pathname } = useLocation()
  return (
    <div className="not-found">
      <h1 tabIndex={-1}>Not in the archive</h1>
      <p>Nothing lives at <code className="hl hl--ra">{pathname}</code>.</p>
      <p>
        Try the <Link to="/">homepage</Link> for the live totals, or a year from{' '}
        <YearLink year={FIRST} /> to <YearLink year={LAST} /> in the banner above.
      </p>
    </div>
  )
}
