import { useEffect, useRef } from 'react'
import { Outlet, useLocation, useParams } from 'react-router'
import { isYear } from '../lib/years'
import { Footer } from './Footer'
import { GithubCorner } from './GithubCorner'
import { YearsBanner } from './YearsBanner'

export function Layout() {
  const { pathname } = useLocation()
  const { year } = useParams()
  const first = useRef(true)
  // After a client-side navigation: start at the top and move focus to the new page's heading
  useEffect(() => {
    if (first.current) return void (first.current = false)
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [pathname])
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <YearsBanner current={isYear(year) ? Number(year) : undefined} />
      <GithubCorner />
      <main id="main" className="page">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
