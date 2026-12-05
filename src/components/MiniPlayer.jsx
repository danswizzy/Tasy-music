import { useRef } from 'react';
import { AudioLines, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function MiniPlayer({ onOpen }) {
  const { track, playing, toggle, next, prev, time, duration } = usePlayer();
  const x0 = useRef(0);
  if (!track) return null;
  const progress = duration ? Math.min(100, (time / duration) * 100) : 0;
  return <div className="mini-player" onTouchStart={(e) => { x0.current = e.touches[0].clientX; }} onTouchEnd={(e) => { const dx = e.changedTouches[0].clientX - x0.current; if (dx < -65) next(); else if (dx > 65) prev(); }}>
    <button className="mini-track" onClick={onOpen}><img src={track.thumb || ''} alt="" className="mini-art" /><span className="mini-info"><span className="mini-title">{track.title}</span><span className="mini-artist">{track.artist}</span></span><AudioLines className="mini-wave" size={17} /></button>
    <div className="mini-controls"><button onClick={prev} aria-label="Previous track"><SkipBack size={17} /></button><button className="mini-play" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={17} fill="currentColor" /> : <Play size={17} fill="currentColor" />}</button><button onClick={next} aria-label="Next track"><SkipForward size={17} /></button></div>
    <div className="mini-progress"><span style={{ width: `${progress}%` }} /></div>
  </div>;
}
