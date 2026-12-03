import { useState } from 'react';
import { Home, Library, Search } from 'lucide-react';
import { PlayerProvider } from './context/PlayerContext';
import { HomeScreen, LibraryScreen, SearchScreen } from './components/Screens';
import MiniPlayer from './components/MiniPlayer';
import NowPlaying from './components/NowPlaying';

const TABS = [
  ['home', 'Home', Home, HomeScreen],
  ['search', 'Search', Search, SearchScreen],
  ['library', 'Your Library', Library, LibraryScreen],
];

export default function App() {
  const [tab, setTab] = useState('home');
  const [open, setOpen] = useState(false);
  const Screen = TABS.find((t) => t[0] === tab)[3];

  return (
    <PlayerProvider>
      <div className="h-full flex flex-col bg-[#121212]">
        <main className="flex-1 overflow-y-auto no-scrollbar pt-[env(safe-area-inset-top)]">
          <Screen />
        </main>
        <MiniPlayer onOpen={() => setOpen(true)} />
        <nav className="flex bg-[#121212] border-t border-white/10 pb-[env(safe-area-inset-bottom)]">
          {TABS.map(([id, label, Icon]) => (
            <button key={id} onClick={() => setTab(id)} className={`flex-1 flex flex-col items-center py-2 text-[11px] ${tab === id ? 'text-white' : 'text-white/50'}`}>
              <Icon size={22} />
              {label}
            </button>
          ))}
        </nav>
        {open && <NowPlaying onClose={() => setOpen(false)} />}
      </div>
    </PlayerProvider>
  );
}
