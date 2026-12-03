import { useEffect, useState } from 'react';
import { searchSongs } from '../services/ytmusic';
import { usePlayer } from '../context/PlayerContext';
import { Shelf, TrackRow } from './TrackList';

const SHELVES = [
  ['Made For You', 'chill mix'],
  ['Jump Back In', 'top hits'],
  ['Trending', 'trending songs now'],
];

export function HomeScreen() {
  const { play } = usePlayer();
  const [data, setData] = useState([]);
  const [err, setErr] = useState(false);

  useEffect(() => {
    Promise.all(SHELVES.map(([, query]) => searchSongs(query)))
      .then(setData)
      .catch(() => setErr(true));
  }, []);

  const quick = data[0]?.slice(0, 6) ?? [];
  return (
    <div className="pb-6">
      <h1 className="px-4 pt-4 text-2xl font-bold">Good day</h1>
      <div className="grid grid-cols-2 gap-2 px-4 pt-4">
        {quick.map((t) => (
          <button key={t.id} onClick={() => play(t, data[0])} className="flex items-center bg-white/10 rounded-md overflow-hidden h-14 text-left">
            <img src={t.thumb} alt={t.title} className="w-14 h-14 object-cover" />
            <span className="px-2 text-xs font-semibold line-clamp-2">{t.title}</span>
          </button>
        ))}
      </div>
      {err && <p className="px-4 pt-6 text-white/60 text-sm">Couldn't load. Check your connection.</p>}
      {data.map((items, i) => <Shelf key={i} title={SHELVES[i][0]} items={items} />)}
    </div>
  );
}

export function SearchScreen() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!q.trim()) { setRes([]); return; }
    const t = setTimeout(async () => {
      setBusy(true);
      try { setRes(await searchSongs(q)); } catch { setRes([]); }
      setBusy(false);
    }, 400);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="px-4 pt-4 pb-6">
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Songs, artists…"
        className="w-full rounded-full bg-white/10 px-4 py-3 text-sm outline-none placeholder:text-white/50"
      />
      {busy && <p className="pt-4 text-sm text-white/60">Searching…</p>}
      <div className="pt-3">{res.map((t) => <TrackRow key={t.id} t={t} list={res} />)}</div>
    </div>
  );
}

export function LibraryScreen() {
  const { liked } = usePlayer();
  return (
    <div className="px-4 pt-4 pb-6">
      <h1 className="text-2xl font-bold mb-3">Your Library</h1>
      <h2 className="text-sm text-white/60 mb-2">Liked Songs</h2>
      {liked.length === 0 && <p className="text-sm text-white/50">Tap the heart in Now Playing to save songs.</p>}
      {liked.map((t) => <TrackRow key={t.id} t={t} list={liked} />)}
    </div>
  );
}
