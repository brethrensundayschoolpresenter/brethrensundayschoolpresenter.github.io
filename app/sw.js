// ترانيم مدارس الأحد — offline: app files network-first (so fixes arrive), hymn/Bible data cache-first
// (new hymn data is written into the 'ssw-data' cache by app.js after checking content.json on GitHub)
const SHELL = 'ssw-shell-v185';
const KEEP = 'ssw-keep', KEEPF = ['data/keys.js', 'data/listen.js'];   // 25 Dec: last good Keys + listen links, kept apart from the shell so an app update can never leave the phone without them (weak internet in church opened the app with no Keys)
let savedUntil = 0;   // page opened from the saved copy: its files too, for a few seconds
const FILES = ['./', 'index.html', 'app.js', 'sync.js', 'engine.js', 'books.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', '../fonts/BalooBhaijaan2-VF-2.ttf', '../fonts/NotoNaskh.ttf', 'data/keys.js', 'data/listen.js'];   // keys.js = approved Keys, network-first like the app files so every publish arrives at once
const MUST = ['./', 'index.html', 'app.js', 'engine.js', 'books.js'];
const DATA = ['data/hymns.js', 'data/topics.js', 'data/stories.js', 'data/bible.js'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    // 28 Nov: only the files the app cannot open without must all arrive; the rest (fonts, icons, keys) are saved one by one,
    // so one file that fails no longer leaves the phone with no offline copy at all
    const s = await caches.open(SHELL); await s.addAll(MUST);
    for (const f of FILES) if (!MUST.includes(f) && !KEEPF.includes(f)) { try { await s.add(f); } catch (x) {} }
    const k = await caches.open(KEEP);
    for (const f of KEEPF) {
      const u = new URL(f, self.registration.scope).href;
      try { const r = await fetch(u, { cache: 'no-cache', credentials: 'same-origin' }); if (r.ok) { await s.put(u, r.clone()); await k.put(u, r); continue; } } catch (x) {}
      try { if (!(await k.match(u))) { const old = await caches.match(u, { ignoreSearch: true }); if (old) await k.put(u, old); } } catch (x) {}   // no internet now: keep the copy the old version had
    }
    const d = await caches.open('ssw-data');
    for (const f of DATA) { const u = new URL(f, self.registration.scope).href; if (!(await d.match(u))) { try { await d.add(u); } catch (x) {} } }
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('ssw-shell-') && k !== SHELL) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/app\/data\//.test(u.pathname) && u.searchParams.has('fresh')) return;   // the page is refreshing its data: go to the network
  if (/\/app\/data\//.test(u.pathname) && !/(keys|listen)\.js$/.test(u.pathname)) {
    e.respondWith((async () => {
      const d = await caches.open('ssw-data'), key = u.origin + u.pathname;
      const hit = await d.match(key); if (hit) return hit;
      const r = await fetch(e.request); if (r.ok) d.put(key, r.clone()); return r;
    })());
    return;
  }
  // 11 Dec: weak internet used to leave the app white for a long time (no timeout). Now: the network gets a few seconds;
  // too slow → the saved copy opens at once, and the new copy keeps downloading in the background for next time.
  // If the page itself came from the saved copy, its files come from the saved copy too (same version together).
  const nav = e.request.mode === 'navigate';
  e.respondWith((async () => {
    const saved = async () => (await caches.match(e.request, { ignoreSearch: true })) || (await caches.match('index.html'));
    const net = fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then(async r => {
        if (r.ok) {
          await (await caches.open(SHELL)).put(e.request, r.clone());
          if (/\/app\/data\/(keys|listen)\.js$/.test(u.pathname)) { try { await (await caches.open(KEEP)).put(u.origin + u.pathname, r.clone()); } catch (x) {} }
        }
        return r;
      });
    e.waitUntil(net.catch(() => {}));
    if (!nav && Date.now() < savedUntil) { const c = await caches.match(e.request, { ignoreSearch: true }); if (c) return c; }
    let slow = false;
    try { return await Promise.race([net, new Promise((_, no) => setTimeout(() => { slow = true; no(0); }, nav ? 3000 : 6000))]); }
    catch (x) {
      const c = await caches.match(e.request, { ignoreSearch: true });
      if (c) { if (nav) savedUntil = Date.now() + 20000; return c; }
      if (slow) { try { return await net; } catch (y) {} }   // nothing saved yet (first open): keep waiting for the network
      return (await saved()) || Response.error();
    }
  })());
});
