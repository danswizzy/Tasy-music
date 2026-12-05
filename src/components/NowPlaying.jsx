import { useEffect, useState } from 'react';
import { ChevronDown, Heart, MessageSquareText, Pause, Play, SkipBack, SkipForward, ListMusic, LoaderCircle } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { getLyrics } from '../services/lyrics';
import Lyrics from './Lyrics';

const fmt = (s = 0) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export default function NowPlaying({ onClose }) {
  const { track, playing, toggle, next, prev, time, duration, seek, quality, error, liked, toggleLike } = usePlayer();
  const [lyrics, setLyrics] = useState(null);
  const [showLyrics, setShowLyrics] = useState(false);
  useEffect(() => { if (!track) return; let alive = true; setLyrics(null); getLyrics(track).then((lines) => { if (alive) setLyrics(lines); }).catch(() => { if (alive) setLyrics([]); }); return () => { alive = false; }; }, [track?.id]);
  if (!track) return null;
  const isLiked = liked.some((item) => item.id === track.id);
  const progress = duration ? (time / duration) * 100 : 0;
  return <div className="player-overlay"><div className="player-backdrop" style={{ backgroundImage: `linear-gradient(180deg,rgba(8,10,14,.32),rgba(8,10,14,.94)),url("${track.thumb}")` }} />
    <div className="player-top"><button className="icon-button" onClick={onClose} aria-label="Close player"><ChevronDown size={23} /></button><div className="player-top-label"><span>NOW PLAYING</span><small>FROM YOUR MUSIC</small></div><button className={`icon-button ${showLyrics ? 'icon-selected' : ''}`} onClick={() => setShowLyrics((v) => !v)} aria-label="Toggle lyrics"><MessageSquareText size={20} /></button></div>
    <div className="player-content">
      {showLyrics ? <div className="lyrics-stage">{lyrics === null ? <div className="lyrics-loading"><LoaderCircle className="spin" size={20} /> Finding the words…</div> : lyrics.length ? <Lyrics lines={lyrics} time={time} seek={seek} /> : <div className="lyrics-empty"><MessageSquareText size={23} /><strong>Lyrics aren’t available</strong><span>Let the music speak for itself.</span></div>}</div> : <div className="player-art-wrap"><img src={track.thumb || ''} alt={`Album art for ${track.title}`} className="player-art" /></div>}
      <div className="player-track-line"><div className="player-track-meta"><h1>{track.title}</h1><p>{track.artist}</p></div><button className={`like-button ${isLiked ? 'liked' : ''}`} onClick={() => toggleLike(track)} aria-label={isLiked ? 'Remove from liked songs' : 'Add to liked songs'}><Heart size={23} fill={isLiked ? 'currentColor' : 'none'} /></button></div>
      <div className="seek-wrap"><input type="range" min="0" max={duration || 1} step="0.25" value={Math.min(time, duration || 1)} onChange={(event) => seek(+event.target.value)} style={{ '--seek-progress': `${progress}%` }} aria-label="Seek track" /><div className="time-row"><span>{fmt(time)}</span><span className="audio-quality">{quality || (error ? 'Playback issue' : 'TASY RADIO')}</span><span>-{fmt(Math.max(0, duration - time))}</span></div></div>
      {error && <p className="player-error">{error}</p>}
      <div className="player-controls"><button className="transport-button" onClick={prev} aria-label="Previous track"><SkipBack size={22} fill="currentColor" /></button><button className="main-play-button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={25} fill="currentColor" /> : <Play size={25} fill="currentColor" />}</button><button className="transport-button" onClick={next} aria-label="Next track"><SkipForward size={22} fill="currentColor" /></button></div>
      <div className="player-bottom-note"><ListMusic size={14} /> A little more you, in every note.</div>
    </div>
  </div>;
}
