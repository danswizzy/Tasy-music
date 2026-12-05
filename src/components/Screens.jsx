import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowRight, Headphones, LoaderCircle, Search, Sparkles } from 'lucide-react';
import { searchSongs } from '../services/ytmusic';
import { usePlayer } from '../context/PlayerContext';
import { Shelf, TrackRow } from './TrackList';

const SHELVES = [
  ['Made for you', 'chill mix'],
  ['A little more energy', 'feel good hits'],
  ['On repeat', 'top hits'],
];
const MOODS = [
  ['✦', 'Easy listening', 'chill music'], ['☼', 'Good energy', 'feel good hits'],
  ['◒', 'Late night', 'late night songs'], ['♫', 'New discoveries', 'new music mix'],
];

export function HomeScreen() {
  const { play } = usePlayer();
  const [data, setData] = useState([]);
  const [busy, setBusy] = useState(true);
  const [err, setErr] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all(SHELVES.map(([, query]) => searchSongs(query).catch(() => [])))
      .then((shelves) => { if (alive) { setData(shelves); setErr(shelves.every((items) => !items.length)); } })
      .finally(() => { if (alive) setBusy(false); });
    return () => { alive = false; };
  }, []);

  const featured = data.find((items) => items.length)?.[0];
  return (
    <div className="home-page page-wrap">
      <div className="welcome-row"><div><p className="eyebrow"><Sparkles size={14} /> YOUR MUSIC, YOUR MOMENT</p><h1>Find your <span>next favorite.</span></h1><p className="welcome-copy">A soundtrack for wherever today takes you.</p></div><div className="welcome-art"><Headphones size={33} strokeWidth={1.3} /><span className="art-orbit orbit-one" /><span className="art-orbit orbit-two" /></div></div>

      <section className="feature-card">
        <div className="feature-copy"><span className="feature-kicker">A GOOD PLACE TO START</span><h2>{featured?.title || 'Your next favorite is waiting.'}</h2><p>{featured ? `${featured.artist} · picked just for you` : 'Fresh finds, familiar favorites, and everything in between.'}</p>
          {featured && <button className="primary-button" onClick={() => play(featured, data.flat())}>Listen now <ArrowRight size={16} /></button>}
        </div>
        {featured?.thumb ? <img className="feature-cover" src={featured.thumb} alt="" /> : <div className="feature-visual"><span>tasy</span><div className="visual-disc"><span /></div></div>}
        <div className="feature-glow" />
      </section>

      <section className="mood-section"><div className="section-heading"><div><p className="eyebrow">SET THE TONE</p><h2>What sounds good?</h2></div><button className="text-action" onClick={() => document.querySelector('.mood-grid')?.scrollIntoView({ behavior: 'smooth', block: 'center' })}>Explore <ArrowDownRight size={15} /></button></div>
        <div className="mood-grid">{MOODS.map(([icon, title, query], index) => <button key={title} className={`mood-card mood-${index + 1}`} onClick={() => playFromQuery(query, play)}><span className="mood-icon">{icon}</span><span>{title}</span><ArrowRight size={15} className="mood-arrow" /></button>)}</div>
      </section>
      {busy && !data.length && <div className="loading-state"><LoaderCircle className="spin" size={19} /> Finding your sound…</div>}
      {err && <div className="empty-message"><Search size={19} /><span>We couldn't load music right now. Check your connection and try again.</span></div>}
      {data.map((items, i) => items.length > 0 && <Shelf key={SHELVES[i][0]} title={SHELVES[i][0]} subtitle={i === 0 ? 'A few things we think you’ll love' : 'Press play and let it roll'} items={items} />)}
      <footer className="page-footer">Made for the way you listen <span>✦</span></footer>
    </div>
  );
}

async function playFromQuery(query, play) {
  try { const songs = await searchSongs(query); if (songs.length) play(songs[0], songs); } catch { /* The home screen also shows connection state. */ }
}

export function SearchScreen() {
  const [q, setQ] = useState('');
  const [res, setRes] = useState([]);
  const [busy, setBusy] = useState(false);
  const [searched, setSearched] = useState(false);
  const { play } = usePlayer();
  useEffect(() => {
    if (!q.trim()) { setRes([]); setSearched(false); setBusy(false); return; }
    let alive = true;
    const timer = setTimeout(async () => {
      setBusy(true);
      try { const items = await searchSongs(q.trim()); if (alive) { setRes(items); setSearched(true); } }
      catch { if (alive) { setRes([]); setSearched(true); } }
      finally { if (alive) setBusy(false); }
    }, 350);
    return () => { alive = false; clearTimeout(timer); };
  }, [q]);
  return <div className="page-wrap inner-page"><p className="eyebrow">A WORLD OF MUSIC</p><h1 className="page-title">Search</h1><p className="page-description">Find a song, artist, or the feeling you’re after.</p>
    <label className="search-box"><Search size={19} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Songs, artists, moods…" aria-label="Search songs and artists" />{q && <button className="clear-search" onClick={() => setQ('')} aria-label="Clear search">×</button>}</label>
    {busy && <div className="loading-state"><LoaderCircle className="spin" size={19} /> Searching for “{q}”</div>}
    {!q && <><p className="subheading">A few places to start</p><div className="search-suggestions">{MOODS.map(([icon, title, query], i) => <button key={title} className={`suggestion suggestion-${i + 1}`} onClick={() => setQ(query)}><span>{icon}</span>{title}<ArrowRight size={15} /></button>)}</div></>}
    {searched && !busy && res.length === 0 && <div className="empty-message"><Search size={19} /><span>No tracks found. Try another song or artist.</span></div>}
    {res.length > 0 && <div className="results-heading"><span>SONGS</span><span>{res.length} results</span></div>}
    <div className="track-list">{res.map((t) => <TrackRow key={t.id} t={t} list={res} />)}</div>
  </div>;
}

export function LibraryScreen() {
  const { liked } = usePlayer();
  return <div className="page-wrap inner-page"><p className="eyebrow">KEPT CLOSE</p><h1 className="page-title">Your library</h1><p className="page-description">All the songs you’ve made yours, in one place.</p>
    <div className="library-card"><div className="library-heart">♥</div><div className="library-intro"><span>YOUR COLLECTION</span><strong>Liked songs</strong><small>{liked.length} {liked.length === 1 ? 'track' : 'tracks'}</small></div><span className="library-spark">✦</span></div>
    {liked.length === 0 ? <div className="empty-library"><div className="empty-heart">♡</div><strong>Your favorites will live here.</strong><p>Tap the heart on any track you love, and it’ll be right here when you need it.</p></div> : <><div className="results-heading"><span>YOUR FAVORITES</span><span>{liked.length} tracks</span></div><div className="track-list">{liked.map((t) => <TrackRow key={t.id} t={t} list={liked} />)}</div></>}
  </div>;
}
