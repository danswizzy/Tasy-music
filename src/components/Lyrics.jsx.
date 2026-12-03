import { useEffect, useRef } from 'react';

export default function Lyrics({ lines, time, seek }) {
  const box = useRef(null);
  const active = lines?.length ? lines.findLastIndex((l) => l.t <= time) : -1;

  useEffect(() => {
    box.current?.querySelector('[data-a="1"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [active]);

  if (lines === null) return <p className="p-6 text-white/60">Loading lyrics…</p>;
  if (!lines.length) return <p className="p-6 text-white/60">No synced lyrics found.</p>;

  return (
    <div ref={box} className="h-full overflow-y-auto no-scrollbar px-6">
      <div className="h-24" />
      {lines.map((l, i) => {
        const isA = i === active;
        const words = l.text.split(' ');
        const p = isA ? Math.min(1, Math.max(0, (time - l.t) / (l.end - l.t))) : 0;
        return (
          <p
            key={i}
            data-a={isA ? 1 : 0}
            onClick={() => seek(l.t)}
            className="text-3xl font-bold py-2 cursor-pointer origin-left transition-all duration-500"
            style={{
              filter: `blur(${isA ? 0 : Math.min(Math.abs(i - active), 4)}px)`,
              transform: `scale(${isA ? 1 : 0.92})`,
              opacity: isA ? 1 : 0.4,
            }}
          >
            {words.map((w, j) => (
              <span key={j} style={{ opacity: isA ? 0.35 + 0.65 * Math.min(1, Math.max(0, p * words.length - j)) : 1 }}>
                {w}{' '}
              </span>
            ))}
          </p>
        );
      })}
      <div className="h-48" />
    </div>
  );
}
