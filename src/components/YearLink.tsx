import type { MouseEvent, ReactNode } from 'react'
import { Link, useNavigate } from 'react-router'
import { cachedYear, loadYear } from '../lib/years'

type Props = { year: number; className?: string; current?: boolean; children?: ReactNode; title?: string; rel?: string }

/** A link to /<year>/ that fetches the year's data first, so the page swaps in whole */
export function YearLink({ year, current, children, ...rest }: Props) {
  const navigate = useNavigate()
  const to = `/${year}/`
  const preload = () => void loadYear(year).catch(() => {})
  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (cachedYear(year) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const root = document.documentElement
    root.dataset.loading = ''
    loadYear(year)
      .then(() => navigate(to), () => (window.location.href = to))
      .finally(() => delete root.dataset.loading)
  }
  return (
    <Link to={to} aria-current={current ? 'page' : undefined} onMouseEnter={preload} onFocus={preload} onClick={onClick} {...rest}>
      {children ?? year}
    </Link>
  )
}
