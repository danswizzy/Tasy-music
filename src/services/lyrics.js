const API = 'https://lrclib.net/api';

function parseLrc(lrc) {
  const lines = lrc
    .split('\n')
    .map((l) => {
      const m = l.match(/^\[(\d+):(\d+(?:\.\d+)?)\](.*)/);
      return m && { t: +m[1] * 60 + parseFloat(m[2]), text: m[3].trim() };
    })
    .filter((l) => l && l.text);
  return lines.map((l, i) => ({ ...l, end: lines[i + 1]?.t ?? l.t + 5 }));
}

export async function getLyrics(track) {
  const p = new URLSearchParams({
    track_name: track.title,
    artist_name: track.artist,
    duration: Math.round(track.duration || 0),
  });
  let r = await fetch(`${API}/get?${p}`);
  let d = r.ok ? await r.json() : null;
  if (!d?.syncedLyrics) {
    const s = await fetch(`${API}/search?track_name=${encodeURIComponent(track.title)}&artist_name=${encodeURIComponent(track.artist)}`);
    const list = s.ok ? await s.json() : [];
    d = list.find((x) => x.syncedLyrics);
  }
  return d?.syncedLyrics ? parseLrc(d.syncedLyrics) : [];
}
