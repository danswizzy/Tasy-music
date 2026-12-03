import { CapacitorHttp } from '@capacitor/core';

const BASE = 'https://music.youtube.com/youtubei/v1';
const WEB_KEY = 'AIzaSyC9XL3ZjWddXya6X74dJoCTL-WEYFDNX30';
const AND_KEY = 'AIzaSyAOghZGza2MQSZkY_zfZ370N-PUdXEo8AI';
const SONGS_FILTER = 'EgWKAQIIAWoKEAkQBRAKEAMQBA%3D%3D';

const WEB_CTX = { client: { clientName: 'WEB_REMIX', clientVersion: '1.20241127.01.00', hl: 'en', gl: 'US' } };
const AND_CTX = { client: { clientName: 'ANDROID_MUSIC', clientVersion: '7.27.52', androidSdkVersion: 30, hl: 'en', gl: 'US' } };
const AND_UA = 'com.google.android.apps.youtube.music/7.27.52 (Linux; U; Android 11) gzip';

const PIPED = [
  'https://pipedapi.kavin.rocks',
  'https://pipedapi.adminforge.de',
  'https://api.piped.private.coffee',
];

async function post(endpoint, key, data, headers = {}) {
  const res = await CapacitorHttp.post({
    url: `${BASE}/${endpoint}?key=${key}&prettyPrint=false`,
    headers: { 'Content-Type': 'application/json', Origin: 'https://music.youtube.com', ...headers },
    data,
    connectTimeout: 8000,
    readTimeout: 8000,
  });
  return typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
}

const toSec = (s = '') => s.split(':').reduce((a, n) => a * 60 + +n, 0);

function parseItem(r) {
  const id =
    r.playlistItemData?.videoId ??
    r.overlay?.musicItemThumbnailOverlayRenderer?.content?.musicPlayButtonRenderer?.playNavigationEndpoint?.watchEndpoint?.videoId;
  if (!id) return null;
  const col = (i) => r.flexColumns?.[i]?.musicResponsiveListItemFlexColumnRenderer?.text?.runs ?? [];
  const parts = col(1).map((x) => x.text).filter((t) => t.trim() !== '•');
  const thumb = r.thumbnail?.musicThumbnailRenderer?.thumbnail?.thumbnails?.at(-1)?.url ?? '';
  return {
    id,
    title: col(0).map((x) => x.text).join(''),
    artist: parts[1] ?? '',
    duration: toSec(parts.at(-1)),
    thumb: thumb.replace(/=w\d+-h\d+.*$/, '=w544-h544'),
  };
}

export async function searchSongs(query) {
  const d = await post('search', WEB_KEY, { context: WEB_CTX, query, params: SONGS_FILTER });
  const sections =
    d?.contents?.tabbedSearchResultsRenderer?.tabs?.[0]?.tabRenderer?.content?.sectionListRenderer?.contents ?? [];
  return sections
    .flatMap((s) => s.musicShelfRenderer?.contents ?? [])
    .map((i) => i.musicResponsiveListItemRenderer)
    .filter(Boolean)
    .map(parseItem)
    .filter(Boolean);
}

async function viaInnerTube(id) {
  const d = await post(
    'player',
    AND_KEY,
    { context: AND_CTX, videoId: id, contentCheckOk: true, racyCheckOk: true },
    { 'User-Agent': AND_UA }
  );
  const f = (d?.streamingData?.adaptiveFormats ?? [])
    .filter((x) => x.url && x.mimeType?.startsWith('audio/'))
    .sort((a, b) => b.bitrate - a.bitrate)[0];
  if (!f) throw new Error('no direct audio url');
  return { url: f.url, quality: `${Math.round(f.bitrate / 1000)} kbps ${f.mimeType.includes('opus') ? 'Opus' : 'AAC'}` };
}

async function viaPiped(id) {
  for (const base of PIPED) {
    try {
      const res = await CapacitorHttp.get({ url: `${base}/streams/${id}`, connectTimeout: 6000, readTimeout: 6000 });
      const d = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
      const f = (d?.audioStreams ?? []).sort((a, b) => b.bitrate - a.bitrate)[0];
      if (f?.url) return { url: f.url, quality: `${Math.round(f.bitrate / 1000)} kbps` };
    } catch {}
  }
  throw new Error('all stream sources failed');
}

export async function resolveStream(id) {
  try {
    return await viaInnerTube(id);
  } catch {
    return viaPiped(id);
  }
}
