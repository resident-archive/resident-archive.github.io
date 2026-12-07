import { use } from 'react'
import { Link, useParams } from 'react-router'
import { RankList } from '../components/RankList'
import { RemixChart } from '../components/RemixChart'
import { Track } from '../components/Track'
import { YearLink } from '../components/YearLink'
import { useHead } from '../lib/useHead'
import { n, spotifyPlaylist } from '../lib/format'
import { yearHead } from '../lib/head'
import type { YearData } from '../lib/types'
import { YEARS, cachedYear, isYear, loadYear, neighbours } from '../lib/years'
import { NotFound } from './NotFound'

export function YearRoute() {
  const { year } = useParams()
  if (!isYear(year)) return <NotFound />
  const y = Number(year)
  // Year links load the data before navigating; back/forward to an unseen year suspends here
  const data = cachedYear(y) ?? use(loadYear(y))
  return <Year key={y} d={data} />
}

const ranked = (rows: { name: string; count: number }[]) => rows.map((r) => ({ key: r.name, label: r.name, count: r.count }))

function Year({ d }: { d: YearData }) {
  useHead(yearHead(d))
  const { prev, next } = neighbours(d.year)
  const share = Math.round((100 * d.onSpotify) / d.total)
  const lists = d.playlists.length
  const summary = (year: number) => YEARS.find((s) => s.year === year)!
  return (
    <article className="year">
      <div className="crumbs">
        <span><Link to="/">RA: Resident Archive</Link> <span aria-hidden="true">›</span> {d.year}</span>
        <span className="pager">
          {prev && <YearLink year={prev} rel="prev">‹ {prev}</YearLink>}
          {next && <YearLink year={next} rel="next">{next} ›</YearLink>}
        </span>
      </div>

      <header className="year__head">
        <h1 tabIndex={-1}>{`RA: ${d.year} in review`}</h1>
        <p className="year__lede">
          {`In ${d.year} the `}<a className="hl hl--ra" href="https://residentadvisor.net/tracks">residentadvisor.net</a> community
          charted <span className="hl hl--ra">{n(d.total)}</span> tracks.{' '}
          <span className="hl hl--spotify">{n(d.onSpotify)}</span>
          {` (${share}%) are on Spotify, in ${lists} playlist${lists === 1 ? '' : 's'}.`}
          {d.folded > 0 && ` Includes the ${n(d.folded)} tracks charted in early 2021.`}
        </p>
      </header>

      <section aria-labelledby="listen">
        <h2 id="listen">Listen on Spotify</h2>
        <ul className="playlists">
          {d.playlists.map((p) => (
            <li key={p.id}><a className="playlist" href={spotifyPlaylist(p.id)}>{p.name}</a></li>
          ))}
        </ul>
      </section>

      <div className="columns">
        <section aria-labelledby="top-artists">
          <h2 id="top-artists">Top artists</h2>
          <p className="note">{`Most tracks charted in ${d.year}`}</p>
          <RankList label={`Top artists of ${d.year}`} rows={ranked(d.topArtists)} />
        </section>
        {d.breakthroughs.length > 0 && (
          <section aria-labelledby="breakthroughs">
            <h2 id="breakthroughs">Breakthrough artists</h2>
            <p className="note">First year on RA, five tracks or more</p>
            <RankList label={`Breakthrough artists of ${d.year}`} rows={ranked(d.breakthroughs)} />
          </section>
        )}
      </div>

      <section aria-labelledby="remix">
        <h2 id="remix">Remix share</h2>
        <p>
          <strong className="big-number">{`${Math.round(d.remixShare)}%`}</strong>
          {` of the year's tracks were remixes, edits or dubs${d.remixShareBefore === null ? '' : ` (${Math.round(d.remixShareBefore)}% in ${d.year - 1})`}.`}
        </p>
        <RemixChart current={d.year} />
      </section>

      <section aria-labelledby="picks">
        <h2 id="picks">Random picks</h2>
        <p className="note">{`Ten tracks from ${d.year} that are on Spotify, drawn again at each rebuild`}</p>
        <ul className="tracks">
          {d.picks.map((t) => <li key={t.spotify}><Track name={t.name} spotify={t.spotify} /></li>)}
        </ul>
      </section>

      {d.mostCharted.length > 0 && (
        <section aria-labelledby="most-charted">
          <h2 id="most-charted">Most charted tracks</h2>
          <p className="note">Times the track appeared in a DJ's RA chart</p>
          <RankList
            label={`Most charted tracks of ${d.year}`}
            rows={d.mostCharted.map((t) => ({ key: t.name, label: <Track name={t.name} spotify={t.spotify} />, count: t.timesCharted, suffix: '×' }))}
          />
        </section>
      )}

      {(d.labels.length > 0 || d.djs.length > 0) && (
        <div className="columns">
          {d.labels.length > 0 && (
            <section aria-labelledby="labels">
              <h2 id="labels">Top labels</h2>
              <RankList label={`Top labels of ${d.year}`} rows={ranked(d.labels)} />
            </section>
          )}
          {d.djs.length > 0 && (
            <section aria-labelledby="djs">
              <h2 id="djs">DJs who charted the most</h2>
              <RankList label={`DJs who charted the most in ${d.year}`} rows={ranked(d.djs)} />
            </section>
          )}
        </div>
      )}

      <nav className="year-nav" aria-label="Other years">
        {prev ? (
          <YearLink year={prev} className="year-nav__link" rel="prev">
            <span className="year-nav__dir">‹ Previous</span>
            <span className="year-nav__year">{prev}</span>
            <span className="year-nav__meta">{n(summary(prev).total)} tracks</span>
          </YearLink>
        ) : <span />}
        {next ? (
          <YearLink year={next} className="year-nav__link year-nav__link--next" rel="next">
            <span className="year-nav__dir">Next ›</span>
            <span className="year-nav__year">{next}</span>
            <span className="year-nav__meta">{n(summary(next).total)} tracks</span>
          </YearLink>
        ) : <Link to="/" className="year-nav__link year-nav__link--next">
            <span className="year-nav__dir">Back to</span>
            <span className="year-nav__year">Home</span>
            <span className="year-nav__meta">live totals</span>
          </Link>}
      </nav>
    </article>
  )
}
