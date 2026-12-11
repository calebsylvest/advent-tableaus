// Advent Tableau's service worker: makes the site an installable app that keeps working offline for the days
// already opened on this device. pwa.js registers it as sw.js?v=<bundle version> with the site's own folder as its
// scope, so on calebsylvest.com it only ever sees /experiments/advent-tableaus/ and on GitHub Pages /advent-tableaus/.
// It never answers a request outside that folder, nor anything but a same-origin GET.
//   pages (navigations, day-N/, the calendar, all-scenes/, parts/)   network first, the cached copy offline
//   day data (days.js, data/*.json, SCENES.md, the manifest)          network first, the cached copy offline
//   scripts and stylesheets with ?v= (stamp-assets.mjs)              cache first: a ?v= never changes
//   everything else in the folder (images, icons, favicon)           from the cache, refreshed in the background
// The date lock is untouched: it runs in the page (advent.js, tableau.js) on the device's own date, online or not,
// and every page is fetched fresh whenever there is a network, so a new day and a fix arrive as before.
// Updates: a new bundle version is a new sw.js URL, so the browser installs it; it waits until every tab running the
// old one is closed (no skipWaiting), so a scene that's playing is never switched under it.
const V = new URL(self.location.href).searchParams.get('v') || 'dev';
const SCOPE = new URL('./', self.location.href).href; // the advent folder, with its trailing slash
const PREFIX = 'advent-tableau-'; // the origin may hold other sites' caches (calebsylvest.com): only ever touch ours
const SHELL = PREFIX + 'shell-' + V, PAGES = PREFIX + 'pages', ASSETS = PREFIX + 'assets';
const OURS = [SHELL, PAGES, ASSETS];
const at = rel => new URL(rel, SCOPE).href;

// the app shell: the calendar page and what it loads, and the shared runtime every scene needs
const STAMPED = ['days.js', 'advent.js', 'track.js', 'sound.js', 'calendar.js', 'pwa.js', 'tableau.css', 'engine.js', 'props.js', 'tableau.js'];
const SHELL_URLS = [
  './',
  ...STAMPED.map(f => f + '?v=' + V),
  'manifest.webmanifest', 'favicon.ico',
  'assets/advent-tableau-tagline.svg', 'assets/favicon-16.png', 'assets/favicon-32.png', 'assets/apple-touch-icon.png',
  'assets/icon-192.png', 'assets/icon-512.png', 'assets/icon-maskable-512.png',
].map(at);

const inScope = url => url.startsWith(SCOPE);
const isPage = (req, url) => req.mode === 'navigate' || req.destination === 'document' || req.destination === 'iframe'
  || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
const isData = url => /\/days\.js$|\.json$|\.md$|\.webmanifest$/.test(url.pathname);
const cacheable = res => res && res.ok && res.type === 'basic' && !res.redirected;

// looks in our caches only (never another site's on the same origin); then, offline, any version of the same file
async function match(req, loose) {
  for (const name of OURS) {
    const hit = await caches.open(name).then(c => c.match(req, { ignoreSearch: !!loose, ignoreVary: true }));
    if (hit) return hit;
  }
  return loose ? null : match(req, true);
}
const exact = async req => {
  for (const name of OURS) { const hit = await caches.open(name).then(c => c.match(req, { ignoreVary: true })); if (hit) return hit; }
  return null;
};

// stores a response; a stamped file replaces its older ?v= copies, so the cache holds one version of each file
async function store(name, req, res) {
  const cache = await caches.open(name);
  const url = new URL(req.url || req);
  if (url.searchParams.has('v')) {
    for (const key of await cache.keys()) {
      const k = new URL(key.url);
      if (k.pathname === url.pathname && k.search !== url.search) await cache.delete(key);
    }
  }
  await cache.put(req, res);
}

const offline = () => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Offline · Advent Tableau</title>
<meta name="theme-color" content="#121726"><style>html,body{margin:0;height:100%;background:#121726;color:#ece4d2;
font:15px/1.5 ui-monospace,Menlo,Consolas,monospace}main{max-width:26em;padding:48px 20px}a{color:#e2bd6a}</style></head>
<body><main><p>You're offline, and this page hasn't been opened on this device yet.</p>
<p>Days you've already opened still work. <a href="${SCOPE}">Back to the calendar</a></p></main></body></html>`,
  { status: 503, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });

// network first; if the network fails, or is slow and a cached copy exists, the cached copy
function networkFirst(event, name, page) {
  const req = event.request;
  const net = fetch(req).then(res => {
    if (cacheable(res)) event.waitUntil(store(name, req, res.clone()));
    return res;
  });
  event.waitUntil(net.catch(() => {}));
  const slow = new Promise(r => setTimeout(r, 4000)).then(async () => (await match(req)) || net);
  slow.catch(() => {});
  return Promise.race([net, slow]).catch(async () => (await match(req)) || (page ? offline() : Response.error()));
}

// cache first for stamped files: a given ?v= is always the same bytes
async function cacheFirst(event) {
  const req = event.request;
  const hit = await exact(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (cacheable(res)) event.waitUntil(store(ASSETS, req, res.clone()));
    return res;
  } catch (e) {
    return (await match(req, true)) || Response.error();
  }
}

// the cached copy at once, refreshed in the background
async function staleWhileRevalidate(event) {
  const req = event.request;
  const hit = await exact(req);
  const net = fetch(req).then(res => {
    if (cacheable(res)) event.waitUntil(store(ASSETS, req, res.clone()));
    return res;
  });
  event.waitUntil(net.catch(() => {}));
  if (hit) return hit;
  return net.catch(async () => (await match(req, true)) || Response.error());
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (!inScope(url.href)) return; // outside the advent folder, or another origin (analytics): not ours
  if (url.pathname === new URL(self.location.href).pathname) return; // sw.js itself
  if (isPage(req, url)) return event.respondWith(networkFirst(event, PAGES, true));
  if (isData(url)) return event.respondWith(networkFirst(event, ASSETS, false));
  if (url.searchParams.has('v')) return event.respondWith(cacheFirst(event));
  event.respondWith(staleWhileRevalidate(event));
});

// a page tells us what it loaded before we controlled it (the first visit), so that day works offline next time
self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type !== 'keep' || !Array.isArray(data.urls)) return;
  event.waitUntil(Promise.all(data.urls.filter(u => typeof u === 'string' && inScope(u)).slice(0, 60).map(async u => {
    const url = new URL(u);
    url.hash = '';
    if (await exact(url.href)) return;
    const page = url.pathname.endsWith('/') || url.pathname.endsWith('.html');
    try {
      const res = await fetch(url.href, { credentials: 'same-origin' });
      if (cacheable(res)) await store(page ? PAGES : ASSETS, url.href, res);
    } catch (e) { /* offline or gone: nothing to keep */ }
  })));
});

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const shell = await caches.open(SHELL);
    await shell.addAll(SHELL_URLS.map(u => new Request(u, { cache: 'no-cache' })));
    // the days already opened here: fetch their pages and scene.js again at this version, so they stay whole offline
    try {
      const assets = await caches.open(ASSETS);
      const scenes = (await assets.keys()).map(k => new URL(k.url)).filter(u => /\/scenes\/[^/]+\/scene\.js$/.test(u.pathname));
      await Promise.all(scenes.map(async u => {
        const next = new URL(u.pathname + '?v=' + V, u).href;
        const res = await fetch(next, { cache: 'no-cache' });
        if (cacheable(res)) await store(ASSETS, next, res);
      }));
      const pages = await caches.open(PAGES);
      await Promise.all((await pages.keys()).map(async k => {
        const res = await fetch(k.url, { cache: 'no-cache' });
        if (cacheable(res)) await pages.put(k, res);
      }));
    } catch (e) { /* best effort: the network-first pages refresh them on the next visit anyway */ }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith(PREFIX) && !OURS.includes(name)) await caches.delete(name);
    // drop stamped files from older versions that this version replaced
    const assets = await caches.open(ASSETS);
    for (const key of await assets.keys()) {
      const v = new URL(key.url).searchParams.get('v');
      if (v && v !== V && (await assets.match(new URL(key.url).pathname + '?v=' + V, { ignoreVary: true }))) await assets.delete(key);
    }
    await self.clients.claim(); // takes the first visit's page; an update only activates once old tabs are gone
  })());
});
