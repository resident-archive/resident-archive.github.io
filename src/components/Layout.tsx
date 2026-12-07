import { Component, Suspense, useEffect, useRef, type ReactNode } from 'react'
import { Outlet, useLocation, useNavigationType, useParams } from 'react-router'
import { isYear } from '../lib/years'
import { Footer } from './Footer'
import { GithubCorner } from './GithubCorner'
import { YearsBanner } from './YearsBanner'

/** A year's data failed to load (offline, or a deploy renamed the chunk): let the server answer instead */
class ReloadOnError extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    window.location.reload()
  }
  render() {
    return this.state.failed ? <p className="loading">Loading…</p> : this.props.children
  }
}

export function Layout() {
  const { pathname } = useLocation()
  const navigation = useNavigationType()
  const { year } = useParams()
  const first = useRef(true)
  // After following a link: start at the top and move focus to the new page's heading.
  // Back and forward keep the browser's own scroll restoration.
  useEffect(() => {
    if (first.current) return void (first.current = false)
    if (navigation === 'POP') return
    window.scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [pathname, navigation])
  return (
    <div className="site">
      <a className="skip" href="#main">Skip to content</a>
      <YearsBanner current={isYear(year) ? Number(year) : undefined} />
      <GithubCorner />
      <main id="main" className="page">
        <ReloadOnError>
          <Suspense fallback={<p className="loading">Loading…</p>}>
            <Outlet />
          </Suspense>
        </ReloadOnError>
      </main>
      <Footer />
    </div>
  )
}
