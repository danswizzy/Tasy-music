import { useState } from 'react';
import { Home, Library, Search, ListMusic, Disc3 } from 'lucide-react';
import { PlayerProvider, usePlayer } from './context/PlayerContext';
import { HomeScreen, LibraryScreen, SearchScreen } from './components/Screens';
import MiniPlayer from './components/MiniPlayer';
import NowPlaying from './components/NowPlaying';

const TABS = [
  ['home', 'Home', Home, HomeScreen],
  ['search', 'Search', Search, SearchScreen],
  ['library', 'Your library', Library, LibraryScreen],
];

function MusicApp() {
  const [tab, setTab] = useState('home');
  const [open, setOpen] = useState(false);
  const { track } = usePlayer();
  const Screen = TABS.find(([id]) => id === tab)[3];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#home" onClick={(event) => { event.preventDefault(); setTab('home'); }}>
          <span className="brand-mark"><Disc3 size={22} strokeWidth={2.2} /></span>
          <span>tasy<span className="brand-period">.</span></span>
        </a>
        <p className="nav-caption">MENU</p>
        <nav className="side-nav" aria-label="Main navigation">
          {TABS.map(([id, label, Icon]) => (
            <button key={id} onClick={() => setTab(id)} className={tab === id ? 'side-link active' : 'side-link'}>
              <Icon size={19} /><span>{label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-note"><span className="pulse-dot" /> Your soundtrack, on repeat.</div>
      </aside>

      <main className="main-column">
        <header className="topbar">
          <div className="mobile-brand"><span className="brand-mark"><Disc3 size={19} /></span>tasy<span className="brand-period">.</span></div>
          <div className="topbar-spacer" />
          <span className="listening-label"><span className="pulse-dot" /> Made for the moment</span>
          <button className="avatar" onClick={() => setTab('library')} aria-label="Open your library">T</button>
        </header>
        <section className="screen-scroll" key={tab}>
          <Screen onPlay={() => setOpen(true)} />
        </section>
        <MiniPlayer onOpen={() => setOpen(true)} />
        <nav className="mobile-nav" aria-label="Main navigation">
          {TABS.map(([id, label, Icon]) => (
            <button key={id} onClick={() => setTab(id)} className={tab === id ? 'mobile-link active' : 'mobile-link'}>
              <Icon size={21} /><span>{label}</span>
            </button>
          ))}
        </nav>
      </main>
      <aside className="right-rail">
        <div className="rail-heading"><ListMusic size={17} /> Up next</div>
        {track ? <p className="rail-copy">Keep the music going. Your queue is ready in the player.</p> : <div className="rail-empty"><span className="rail-disc"><Disc3 size={26} /></span><strong>Nothing playing yet</strong><span>Pick a track and make it yours.</span></div>}
        <div className="rail-footer">A little more you, in every note.</div>
      </aside>
      {open && <NowPlaying onClose={() => setOpen(false)} />}
    </div>
  );
}

export default function App() {
  return <PlayerProvider><MusicApp /></PlayerProvider>;
}
