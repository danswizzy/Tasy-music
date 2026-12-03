import { useEffect, useState } from 'react';
import { ChevronDown, Heart, MessageSquareText, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { usePlayer } from '../context/PlayerContext';
import { getLyrics } from '../services/lyrics';
import { artColors, DEFAULT_COLORS } from '../utils/artColors';
import Lyrics from './Lyrics';

const fmt = (s = 0) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const POS = ['-top-20 -left-20', '-top-20 -right-20', '-bottom-20 -left-20', '-bottom-20 -right-20'];

export default function NowPlaying({ onClose }) {
  const { track, playing, toggle, next, prev, time, duration, seek, quality, error, liked, toggleLike } = usePlayer();
  const [colors, setColors] = useState(DEFAULT_COLORS);
  const [lyrics, setLyrics] = useState(null);
  const [showLyrics, setShowLyrics] = useState(false);

  useEffect(() => {
    if (!track) return;
    artColors(track.thumb).then(setColors);
    setLyrics(null);
    getLyrics(track).then(setLyrics).catch(() => setLyrics([]));
  }, [track?.id]);

  if (!track) return null;
  const isLiked = liked.some((x) => x.id === track.id);

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#121212] overflow-hidden">
      {colors.map((c, i) => (
        <div key={i} className={`absolute w-[70vw] h-[70vw] rounded-full blur-3xl opacity-70 transition-colors duration-1000 ${POS[i]}`} style={{ background: c }} />
      ))}
      <div className="absolute inset-0 bg-black/30" />

      <div className="relative flex flex-col h-full px-6 pt-[max(env(safe-area-inset-top),16px)] pb-[max(env(safe-area-inset-bottom),20px)]">
        <div className="flex items-center justify-between">
          <button onClick={onClose} className="p-1"><ChevronDown size={28} /></button>
          <button onClick={() => setShowLyrics((v) => !v)} className={`p-1 ${showLyrics ? 'text-white' : 'text-white/60'}`}>
            <MessageSquareText size={24} />
          </button>
        </div>

        {showLyrics ? (
          <div className="flex-1 min-h-0 -mx-6 mt-2">
            <Lyrics lines={lyrics} time={time} seek={seek} />
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <img
              src={track.thumb}
              alt={track.title}
              className="w-full max-w-sm aspect-square rounded-3xl object-cover shadow-2xl transition-transform duration-500"
              style={{ transform: `scale(${playing ? 1 : 0.86})` }}
            />
          </div>
        )}

        <div className="flex items-center justify-between mt-4">
          <div className="min-w-0">
            <p className="text-xl font-bold truncate">{track.title}</p>
            <p className="text-white/70 truncate">{track.artist}</p>
          </div>
          <button onClick={() => toggleLike(track)} className="p-2">
            <Heart size={24} fill={isLiked ? '#fff' : 'none'} />
          </button>
        </div>

        <input
          type="range" min={0} max={duration || 1} step={0.1} value={time}
          onChange={(e) => seek(+e.target.value)}
          className="w-full mt-3 accent-white"
        />
        <div className="flex justify-between text-xs text-white/70">
          <span>{fmt(time)}</span>
          {quality && <span className="px-2 rounded bg-white/20 text-[10px] leading-5">{quality}</span>}
          <span>-{fmt(Math.max(0, duration - time))}</span>
        </div>
        {error && <p className="text-center text-xs text-red-300 mt-1">{error}</p>}

        <div className="flex items-center justify-center gap-10 mt-4">
          <button onClick={prev}><SkipBack size={32} fill="white" /></button>
          <button onClick={toggle} className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center">
            {playing ? <Pause size={30} fill="black" /> : <Play size={30} fill="black" />}
          </button>
          <button onClick={next}><SkipForward size={32} fill="white" /></button>
        </div>
      </div>
    </div>
  );
}
