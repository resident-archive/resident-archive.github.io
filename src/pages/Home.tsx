import type { CSSProperties } from 'react'
import { SPOTIFY_PROFILE, n, splitName, spotifyTrack, timeAgo } from '../lib/format'
import { useLive, useNow } from '../lib/live'
import { YEARS } from '../lib/years'
import { Link } from 'react-router'
import { YearLink } from '../components/YearLink'
import { homeHead } from '../lib/head'
import { useHead } from '../lib/useHead'

function ChartIcon() {
  return (
    <svg className="icon-chart" viewBox="0 0 512 512" aria-hidden="true">
      <path fill="currentColor" d="M496 384H64V80c0-8.84-7.16-16-16-16H16C7.16 64 0 71.16 0 80v336c0 17.67 14.33 32 32 32h464c8.84 0 16-7.16 16-16v-32c0-8.84-7.16-16-16-16zM464 96H345.94c-21.38 0-32.09 25.85-16.97 40.97l32.4 32.4L288 242.75l-73.37-73.37c-12.5-12.5-32.76-12.5-45.25 0l-68.69 68.69c-6.25 6.25-6.25 16.38 0 22.63l22.62 22.62c6.25 6.25 16.38 6.25 22.63 0L192 237.25l73.37 73.37c12.5 12.5 32.76 12.5 45.25 0l96-96 32.4 32.4c15.12 15.12 40.97 4.41 40.97-16.97V112c.01-8.84-7.15-16-15.99-16z" />
    </svg>
  )
}

function LastSong() {
  const { stats } = useLive()
  const now = useNow()
  const id = stats.spotify_last_uri.replace('spotify:track:', '')
  const { title, artists } = splitName(stats.spotify_last_name ?? '')
  return (
    <aside className="last-song" aria-label="Last song found">
      <iframe
        title="Last song found, on Spotify"
        src={`https://open.spotify.com/embed/track/${id}`}
        loading="lazy"
        allow="encrypted-media"
      />
      <p className="last-song__meta">
        Last song found <em>{now ? timeAgo(stats.spotify_last_find_time, now) : ' '}</em>
      </p>
      {title && (
        <p className="track">
          <a className="hl hl--spotify track__title" href={spotifyTrack(id)}>{title}</a>
          {artists && <span className="track__artists">{artists}</span>}
        </p>
      )}
    </aside>
  )
}

function YearsList() {
  const most = Math.max(...YEARS.map((y) => y.total))
  return (
    <section className="years-list" aria-labelledby="years-heading">
      <h2 id="years-heading">Years in review</h2>
      <p className="note">Tracks charted each year, <span className="key key--spotify" /> the share on Spotify. Open a year for its top artists, breakthroughs and random picks.</p>
      <ol>
        {YEARS.map((y) => (
          <li key={y.year}>
            <YearLink year={y.year} className="years-list__row">
              <span className="years-list__year">{y.year}</span>
              <span className="years-list__bar" style={{ '--total': y.total / most, '--found': y.onSpotify / y.total } as CSSProperties} aria-hidden="true">
                <span />
              </span>
              <span className="years-list__count">{n(y.total)}</span>
              <span className="years-list__share">{`${Math.round((100 * y.onSpotify) / y.total)}%`}</span>
            </YearLink>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Home() {
  const { stats } = useLive()
  useHead(homeHead(stats, []))
  return (
    <>
      <div className="home">
        <div className="home__intro">
          <h1 tabIndex={-1}><Link to="/">RA: Resident Archive</Link></h1>
          <p className="tagline">Discover underrated, any-style, electronic music</p>
          <p>
            Over 15 years, the <a className="hl hl--ra" href="https://residentadvisor.net/tracks">residentadvisor.net</a> community
            referenced as many as <span className="hl hl--ra">{n(stats.total_ra_songs)}</span> songs.
          </p>
          <p>
            Resident Archive lets you listen to <span className="hl hl--spotify">{n(stats.total_spotify_songs)}</span>
            {` (${stats.ratio_ra_spotify.toFixed(2)}% `}<ChartIcon />) of those songs on Spotify through{' '}
            <a className="hl hl--spotify" href={SPOTIFY_PROFILE}>{`${stats.total_playlists} playlists`}</a> sorted by year.
          </p>
        </div>
        <LastSong />
      </div>
      <YearsList />
    </>
  )
}
