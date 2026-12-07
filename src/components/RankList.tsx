import type { CSSProperties, ReactNode } from 'react'
import { n } from '../lib/format'

type Row = { key: string; label: ReactNode; count: number; suffix?: string }

/** A ranked list where each row carries a black bar as long as its count, the site's highlight turned into data */
export function RankList({ rows, label }: { rows: Row[]; label: string }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <ol className="rank" aria-label={label}>
      {rows.map((r, i) => (
        <li key={r.key} style={{ '--share': r.count / max, '--i': i } as CSSProperties}>
          <span className="rank__pos">{i + 1}</span>
          <span className="rank__name">{r.label}</span>
          <span className="rank__count">{n(r.count)}{r.suffix}</span>
        </li>
      ))}
    </ol>
  )
}
