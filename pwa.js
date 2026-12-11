// Registers the service worker (sw.js) that makes Advent Tableau an installable app and keeps the days already opened
// working offline. Every page loads it last. Paths come from this script's own address, so it works from the calendar,
// a day-N/ page or the behind-the-scenes pages, on GitHub Pages and through calebsylvest.com/experiments/advent-tableaus/:
// the worker's scope is the advent folder and nothing above it. It passes on its own ?v= (the bundle version, from
// scripts/stamp-assets.mjs), so each deploy is a new worker. Registration waits for the page to load, so a scene's
// start never waits on it; if anything fails, the site works as before, only without offline.
(() => {
  const me = document.currentScript && document.currentScript.src;
  if (!me || !('serviceWorker' in navigator) || !window.isSecureContext) return;
  const v = new URL(me).searchParams.get('v');
  const sw = new URL('sw.js' + (v ? '?v=' + v : ''), me).href;
  const scope = new URL('./', me).href;
  const start = () => {
    navigator.serviceWorker.register(sw, { scope }).then(() => navigator.serviceWorker.ready).then(reg => {
      // the first visit loads before the worker runs: tell it what this page loaded, so this day works offline next
      // time (it skips what it already holds)
      if (!reg.active) return;
      const urls = [location.href, ...performance.getEntriesByType('resource').map(e => e.name)].filter(u => u.startsWith(scope));
      reg.active.postMessage({ type: 'keep', urls });
    }).catch(() => { /* no worker: the site still works online */ });
  };
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
