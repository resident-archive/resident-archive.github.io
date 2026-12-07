import { splitName, spotifyTrack } from '../lib/format'

/** Title on one line, artists under it, like the last song on the homepage */
export function Track({ name, spotify }: { name: string; spotify: string | null }) {
  const { title, artists } = splitName(name)
  return (
    <span className="track">
      {spotify ? <a className="hl hl--spotify track__title" href={spotifyTrack(spotify)}>{title}</a> : <span className="track__title">{title}</span>}
      {artists && <span className="track__artists">{artists}</span>}
    </span>
  )
}
