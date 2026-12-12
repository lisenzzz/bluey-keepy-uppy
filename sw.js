importScripts('./media-list.js');

const PREFIX = 'bluey-keepy-uppy-';
const CACHE = PREFIX + self.REVISION;
const SCOPE = self.registration.scope;
const abs = path => new URL(path, self.location).href;
const SHELL = abs('./index.html');
const FILM_URLS = self.FILMS.map(abs);
const KNOWN = new Set([...self.CORE, ...self.FILMS].map(abs));
const openLesson = () => caches.open(CACHE);

/* ---------- lifecycle ---------- */

self.addEventListener('install', event => {
  event.waitUntil(
    openLesson()
      .then(cache => cache.addAll(self.CORE.map(path => new Request(abs(path), {cache: 'reload'}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(key => key.startsWith(PREFIX) && key !== CACHE);
    const fromFlatStage = old.length && !(await caches.match(abs('./vendor/studio3d.js'), {cacheName: old[0]}));
    await Promise.all(old.map(key => caches.delete(key)));
    await self.clients.claim();
    // A previous cache-first worker may have returned the old page once.
    // Refresh only explicit 3D entry links during that one migration.
    if(old.length){
      const pages=await self.clients.matchAll({type:'window'});
      for(const page of pages){
        const entry=new URL(page.url).searchParams.get('edition');
        if(page.url.startsWith(SCOPE)&&(entry==='motion'||entry==='cinema'||entry==='hd'||(entry==='3d'&&fromFlatStage))){
          // A navigation needs the new fetch handler, which waits for activation.
          // Start it here but never hold activate.waitUntil open for the response.
          void page.navigate(page.url).catch(()=>{});
        }
      }
    }
  })());
});

/* ---------- messaging: manual episode download ---------- */

const broadcast = async message => {
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  windows.filter(c => c.url.startsWith(SCOPE)).forEach(client => client.postMessage(message));
};

const isReady = async () => {
  const cache = await openLesson();
  const hits = await Promise.all(FILM_URLS.map(url => cache.match(url)));
  return hits.every(Boolean);
};

let saving = null;   // shared in-flight download promise
let progress = null; // last progress message, replayed to late joiners

async function download() {
  const cache = await openLesson();
  const total = FILM_URLS.length;
  let count = 0;
  const report = () => broadcast(progress = { type: 'progress', count, total });

  try {
    await report();
    for (const url of FILM_URLS) {
      if (!(await cache.match(url))) {
        const res = await fetch(url, { cache: 'no-store' });
        if (res.status !== 200 || res.type !== 'basic') throw new Error(`${res.status} ${url}`);
        await cache.put(url, res);
      }
      count++;
      await report();
    }
    await broadcast({ type: 'ready' });
  } catch {
    await broadcast({ type: 'failed' });
  } finally {
    progress = null;
  }
}

function save(source) {
  if (saving) {
    if (progress && source) source.postMessage(progress);
    return saving;
  }
  return (saving = download().finally(() => { saving = null; }));
}

self.addEventListener('message', event => {
  const { type } = event.data || {};
  if (type === 'save') {
    event.waitUntil(save(event.source));
  } else if (type === 'check') {
    event.waitUntil(
      isReady().then(ready => event.source?.postMessage({ type: 'availability', ready, bytes: self.TOTAL_BYTES }))
    );
  }
});

/* ---------- fetch ---------- */

const unredirect = res => (res.redirected ? new Response(res.body, res) : res);

async function fetchAndStore(event, key) {
  const res = await fetch(event.request);
  if (res.status === 200 && res.type === 'basic' && KNOWN.has(key)) {
    const copy = res.clone();
    event.waitUntil(openLesson().then(cache => cache.put(key, copy)));
  }
  return res;
}

// The browser requests a fresh media URL after upgrades. Full downloads,
// ordinary fetches and iPad byte ranges share the same offline cache entry.
function cacheKey(request) {
  const key = new URL(request.url);
  if (/^\?v=film[0-9]+$/.test(key.search)) key.search = '';
  return key.href;
}

async function cacheFirst(event) {
  const key = cacheKey(event.request);
  const hit = await (await openLesson()).match(key);
  return hit || fetchAndStore(event, key);
}

async function navigate(event) {
  const url = new URL(event.request.url);
  url.search = '';
  const cache = await openLesson();
  const hit = await cache.match(url.href);
  if (hit) return unredirect(hit);
  try {
    return await fetchAndStore(event, url.href);
  } catch {
    const shell = await cache.match(SHELL);
    return shell ? unredirect(shell) : Response.error();
  }
}

async function partial(res, header) {
  const blob = await res.blob();
  const size = blob.size;
  const m = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  let start, end;

  if (m && m[1]) {
    start = Number(m[1]);
    end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
  } else if (m && m[2]) {
    start = Math.max(size - Number(m[2]), 0); // suffix: last N bytes
    end = size - 1;
  }

  if (start === undefined || start > end || start >= size) {
    return new Response(null, {
      status: 416,
      statusText: 'Range Not Satisfiable',
      headers: { 'Content-Range': `bytes */${size}` }
    });
  }

  const headers = new Headers({
    'Accept-Ranges': 'bytes',
    'Content-Range': `bytes ${start}-${end}/${size}`,
    'Content-Length': String(end - start + 1)
  });
  const type = res.headers.get('Content-Type') || blob.type;
  if (type) headers.set('Content-Type', type);

  return new Response(blob.slice(start, end + 1, type), {
    status: 206,
    statusText: 'Partial Content',
    headers
  });
}

async function ranged(request) {
  const hit = await (await openLesson()).match(cacheKey(request));
  if (!hit || hit.status !== 200) return fetch(request); // partial content is never stored
  return partial(hit, request.headers.get('Range'));
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (new URL(request.url).origin !== self.location.origin || !request.url.startsWith(SCOPE)) return;

  if (request.headers.has('Range')) event.respondWith(ranged(request));
  else if (request.mode === 'navigate') event.respondWith(navigate(event));
  else event.respondWith(cacheFirst(event));
});
