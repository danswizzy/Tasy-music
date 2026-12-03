import { useRef } from 'react';
import { Pause, Play } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';

export default function MiniPlayer({ onOpen }) {
  const { track, playing, toggle, next, prev, time, duration } = usePlayer();
  const x0 = useRef(0);
  if (!track) return null;
  return (
    <div
      className="mx-2 mb-1 rounded-lg overflow-hidden bg-[#2a2a2a]"
      onClick={onOpen}
      onTouchStart={(e) => (x0.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - x0.current;
        if (dx < -60) next(); else if (dx > 60) prev();
      }}
    >
      <div className="flex items-center gap-3 p-2">
        <img src={track.thumb} alt={track.title} className="w-10 h-10 rounded object-cover" />
        <div className="flex-1 min-w-0">
          <p className="truncate text-sm font-semibold">{track.title}</p>
          <p className="truncate text-xs text-white/60">{track.artist}</p>
        </div>
        <button onClick={(e) => { e.stopPropagation(); toggle(); }} className="p-2">
          {playing ? <Pause fill="white" size={22} /> : <Play fill="white" size={22} />}
        </button>
      </div>
      <div className="h-0.5 bg-white/20">
        <div className="h-full bg-white" style={{ width: `${duration ? (time / duration) * 100 : 0}%` }} />
      </div>
    </div>
  );
}
