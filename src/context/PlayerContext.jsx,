import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { resolveStream } from '../services/ytmusic';

const Ctx = createContext(null);
export const usePlayer = () => useContext(Ctx);

const cache = new Map();
const resolve = (id) => {
  if (!cache.has(id)) cache.set(id, resolveStream(id).catch((e) => { cache.delete(id); throw e; }));
  return cache.get(id);
};

export function PlayerProvider({ children }) {
  const audio = useRef(null);
  if (!audio.current) audio.current = new Audio();
  const q = useRef({ queue: [], index: -1 });
  const [track, setTrack] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [quality, setQuality] = useState('');
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(() => JSON.parse(localStorage.getItem('tasy.liked') || '[]'));

  const load = useCallback(async (queue, index) => {
    q.current = { queue, index };
    const t = queue[index];
    setTrack(t); setError(''); setTime(0); setQuality('');
    try {
      const s = await resolve(t.id);
      if (q.current.index !== index) return;
      audio.current.src = s.url;
      setQuality(s.quality);
      await audio.current.play();
    } catch {
      setError('Could not play this track');
    }
  }, []);

  const play = useCallback((t, list = [t]) => load(list, Math.max(0, list.findIndex((x) => x.id === t.id))), [load]);
  const next = useCallback(() => { const { queue, index } = q.current; if (index < queue.length - 1) load(queue, index + 1); }, [load]);
  const prev = useCallback(() => {
    const { queue, index } = q.current;
    if (audio.current.currentTime > 3 || index <= 0) audio.current.currentTime = 0;
    else load(queue, index - 1);
  }, [load]);
  const toggle = () => (audio.current.paused ? audio.current.play() : audio.current.pause());
  const seek = (s) => { audio.current.currentTime = s; setTime(s); };
  const toggleLike = (t) =>
    setLiked((l) => {
      const n = l.some((x) => x.id === t.id) ? l.filter((x) => x.id !== t.id) : [t, ...l];
      localStorage.setItem('tasy.liked', JSON.stringify(n));
      return n;
    });

  useEffect(() => {
    const a = audio.current;
    const onTime = () => {
      setTime(a.currentTime);
      const { queue, index } = q.current;
      if (a.duration - a.currentTime < 20 && queue[index + 1]) resolve(queue[index + 1].id).catch(() => {});
    };
    const on = { timeupdate: onTime, durationchange: () => setDuration(a.duration || 0), play: () => setPlaying(true), pause: () => setPlaying(false), ended: next };
    Object.entries(on).forEach(([e, f]) => a.addEventListener(e, f));
    return () => Object.entries(on).forEach(([e, f]) => a.removeEventListener(e, f));
  }, [next]);

  useEffect(() => {
    if (!track || !('mediaSession' in navigator)) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title, artist: track.artist,
      artwork: [{ src: track.thumb, sizes: '544x544', type: 'image/jpeg' }],
    });
    const a = audio.current;
    const h = { play: () => a.play(), pause: () => a.pause(), nexttrack: next, previoustrack: prev, seekto: (e) => { a.currentTime = e.seekTime; } };
    Object.entries(h).forEach(([k, v]) => { try { navigator.mediaSession.setActionHandler(k, v); } catch {} });
  }, [track?.id, next, prev]);

  return (
    <Ctx.Provider value={{ track, playing, time, duration, quality, error, liked, play, next, prev, toggle, seek, toggleLike }}>
      {children}
    </Ctx.Provider>
  );
}
