import { Play, AudioLines } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export function TrackRow({ t, list }) {
  const { play, track, playing } = usePlayer();
  const active = track?.id === t.id;
  return <button onClick={() => play(t, list)} className={`track-row ${active ? 'track-active' : ''}`} aria-label={`Play ${t.title} by ${t.artist}`}>
    <span className="track-art-wrap"><img src={t.thumb || ''} alt="" className="track-art" />{active && playing && <span className="track-playing"><AudioLines size={17} /></span>}</span>
    <span className="track-meta"><span className="track-title">{t.title || 'Unknown track'}</span><span className="track-artist">{t.artist || 'Unknown artist'}</span></span>
    <span className="track-play"><Play size={16} fill="currentColor" /></span>
  </button>;
}

export function Shelf({ title, subtitle, items }) {
  const { play } = usePlayer();
  return <section className="music-shelf"><div className="section-heading shelf-heading"><div><h2>{title}</h2><p>{subtitle}</p></div><span className="shelf-count">{String(items.length).padStart(2, '0')} TRACKS</span></div>
    <div className="shelf-scroll">{items.map((t, i) => <button key={t.id} onClick={() => play(t, items)} className="album-card"><span className="album-art-wrap"><img src={t.thumb || ''} alt="" className="album-art" /><span className="album-play"><Play size={17} fill="currentColor" /></span><span className="album-index">{String(i + 1).padStart(2, '0')}</span></span><span className="album-title">{t.title}</span><span className="album-artist">{t.artist || 'YouTube Music'}</span></button>)}</div>
  </section>;
}
