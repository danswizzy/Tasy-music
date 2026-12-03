import { usePlayer } from '../context/PlayerContext';

export function TrackRow({ t, list }) {
  const { play, track } = usePlayer();
  return (
    <button onClick={() => play(t, list)} className="flex items-center gap-3 w-full text-left py-2">
      <img src={t.thumb} className="w-12 h-12 rounded object-cover bg-white/10" />
      <div className="min-w-0">
        <p className={`truncate text-sm font-semibold ${track?.id === t.id ? 'text-green-400' : ''}`}>{t.title}</p>
        <p className="truncate text-xs text-white/60">{t.artist}</p>
      </div>
    </button>
  );
}

export function Shelf({ title, items }) {
  const { play } = usePlayer();
  return (
    <section className="mt-6">
      <h2 className="px-4 mb-3 text-xl font-bold">{title}</h2>
      <div className="flex gap-3 overflow-x-auto px-4 no-scrollbar snap-x">
        {items.map((t) => (
          <button key={t.id} onClick={() => play(t, items)} className="w-36 shrink-0 snap-start text-left">
            <img src={t.thumb} className="w-36 h-36 rounded-lg object-cover bg-white/10" />
            <p className="mt-2 text-sm font-semibold truncate">{t.title}</p>
            <p className="text-xs text-white/60 truncate">{t.artist}</p>
          </button>
        ))}
      </div>
    </section>
  );
}
