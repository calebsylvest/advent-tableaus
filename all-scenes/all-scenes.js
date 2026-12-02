'use strict';
// All scenes (all-scenes/): every day in order, each open, built day playing in its own frame. Behind the scenes,
// for sharing (Caleb, 2026-12-02). Days not yet open (advent.js: the same lock as the calendar, with ?today= and
// ?preview=1) show only their title and the date they open.
//
// How a scene is mounted: the day's own page (day-N/index.html, as scripts/day-pages.mjs writes it) is fetched and
// run in an iframe through srcdoc, with a few lines put in before its scripts run:
//   - <base href="…/day-N/"> so its relative links load the same files as the real page;
//   - the portfolio's analytics tag (which calebsylvest.com adds to every page it serves) taken out, so a scene in
//     this page is never counted as a page view of its day;
//   - a frame clock (window.__embed) that wraps requestAnimationFrame, so this page can pause and resume the
//     runtime's loop, and counts the frames it lets through (the tests read that count);
//   - ADVENT.preview = true after days.js, so the frame's own lock never sends it back to the calendar (only open
//     days are mounted, unless this page itself is in preview);
//   - AdventTrack = null after track.js (and window.gtag locked to undefined), so no analytics event is sent;
//   - TableauSound.muted from this page's sound switch, after sound.js;
//   - a style that hides the page chrome (back arrow, replay and speaker, day and title): this page has its own.
// The scenes, the runtime and the day pages stay exactly as they are.
//
// A scene runs only while at least a third of it is in view (or once Play is pressed), pauses when it leaves, and
// is unloaded when it is more than a screen and a half away. Before that it shows a still: its first frame,
// taken once from a paused frame.
(() => {
  const ROOT = '../';
  const REPO = 'https://github.com/calebsylvest/advent-tableaus/blob/main/SCENES.md#day-';
  const A = window.ADVENT, AD = window.Advent;
  // the links keep ?preview=1 and ?today= (as the calendar's do)
  for (const [id, href] of [['home', ROOT], ['calendar', ROOT]]) document.getElementById(id).href = href + AD.search;
  document.querySelector('.bar nav a[href="../parts/"]').href = ROOT + 'parts/' + AD.search;
  const note = document.getElementById('note');
  if (AD.preview) { note.hidden = false; note.innerHTML = 'Preview: every day is open. <a href="./">Leave preview</a>'; }
  else if (new URLSearchParams(location.search).get('today')) {
    note.hidden = false;
    note.textContent = 'Showing the days as of ' + AD.today.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + '.';
  }
  const list = document.getElementById('days');
  const soundButton = document.getElementById('sound');
  let soundOn = false;

  const EMBED_CSS = '#chrome, #meta, #label { display: none !important; } body.scene { cursor: default; }';
  const HARNESS = `(function () {
    var raf = window.requestAnimationFrame.bind(window);
    var E = window.__embed = { paused: true, frames: 0, pending: null };
    window.requestAnimationFrame = function (cb) {
      if (E.paused) { E.pending = cb; return 0; }
      return raf(function (t) { if (E.paused) { E.pending = cb; return; } E.frames++; cb(t); });
    };
    E.pause = function () { E.paused = true; };
    E.resume = function () {
      if (!E.paused) return;
      E.paused = false;
      var cb = E.pending; E.pending = null;
      if (cb) window.requestAnimationFrame(cb);
    };
    try { Object.defineProperty(window, 'gtag', { value: undefined, writable: false, configurable: false }); } catch (e) {}
  })();`;

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const pageCache = new Map();
  function dayPage(n) {
    if (!pageCache.has(n)) pageCache.set(n, fetch(ROOT + 'day-' + n + '/').then(r => {
      if (!r.ok) throw new Error('day-' + n + '/ ' + r.status);
      return r.text();
    }));
    return pageCache.get(n);
  }
  function srcdoc(n, html) {
    const base = new URL(ROOT + 'day-' + n + '/', location.href).href;
    const after = (file, code) => {
      const re = new RegExp('(<script src="\\.\\./' + file.replace('.', '\\.') + '[^"]*"></script>)');
      if (!re.test(html)) throw new Error('day-' + n + ' has no ' + file);
      html = html.replace(re, '$1<script>' + code + '</script>');
    };
    // the analytics tag calebsylvest.com adds to the pages it serves: the gtag.js loader and its config script
    html = html.replace(/<script[^>]*googletagmanager\.com[^>]*><\/script>/gi, '')
      .replace(/<script>(?:(?!<\/script>)[\s\S])*?(?:dataLayer|gtag\()(?:(?!<\/script>)[\s\S])*?<\/script>/gi, '');
    html = html.replace(/<head>/i, '<head><base href="' + base + '"><script>' + HARNESS + '</script><style>' + EMBED_CSS + '</style>');
    after('days.js', 'window.ADVENT.preview = true;');
    after('track.js', 'window.AdventTrack = null;');
    if (/sound\.js/.test(html)) after('sound.js', 'if (window.TableauSound) TableauSound.muted = ' + !soundOn + ';');
    return html;
  }

  /* ---------- the cards ---------- */
  const cards = [];
  for (const d of A.days) {
    const el = document.createElement('section');
    el.className = 'day';
    el.id = 'day-' + d.day;
    if (!AD.isOpen(d.day)) {
      // not open yet: its title and the day it opens, nothing more
      el.classList.add('locked');
      el.innerHTML = `<header><h2><small>Day ${d.day}</small>${esc(d.title)}</h2><span class="tools"><span class="opens">opens Dec ${d.day}</span></span></header>`;
      list.append(el);
      cards.push({ day: d.day, entry: d, el, state: 'locked' });
      continue;
    }
    const page = ROOT + 'day-' + d.day + '/' + AD.search;
    el.innerHTML = `<header>
        <h2><small>Day ${d.day} · ${esc(d.ref)}</small>${esc(d.title)}</h2>
        <span class="links">${d.scene ? `<a href="${page}">day-${d.day}/</a>` : ''}<a href="${REPO}${d.day}">card</a></span>
        <span class="tools">${d.scene ? '<span class="state">still</span><button type="button" class="replay">Replay</button>' : '<span class="state">planned</span>'}</span>
      </header>`;
    const card = { day: d.day, entry: d, el, frame: null, state: d.scene ? 'still' : 'planned', want: false, played: false, still: null, near: false };
    if (d.scene) {
      const stage = document.createElement('div');
      stage.className = 'stage';
      stage.innerHTML = '<div class="still"><span class="loading">loading still…</span></div><button type="button" class="play">▶ Play</button>';
      el.append(stage);
      card.stage = stage;
      card.stillEl = stage.querySelector('.still');
      card.playButton = stage.querySelector('.play');
      card.stateEl = el.querySelector('.state');
      card.playButton.addEventListener('click', () => { card.played = true; run(card); });
      el.querySelector('.replay').addEventListener('click', () => replay(card));
    } else {
      const p = document.createElement('div');
      p.className = 'planned';
      p.textContent = 'Not built yet.';
      el.append(p);
      card.plannedEl = p;
    }
    list.append(el);
    cards.push(card);
  }
  const built = cards.filter(c => c.stage);
  const openN = cards.filter(c => c.state !== 'locked').length;
  document.getElementById('count').textContent = openN === 25 ? 'all 25 days' : openN + ' of 25 days open';

  function setState(card, state) {
    card.state = state;
    if (card.stateEl) {
      card.stateEl.textContent = state;
      card.stateEl.classList.toggle('running', state === 'running');
    }
  }

  /* ---------- mounting, running, pausing, unloading ---------- */
  function mount(card) {
    if (card.frame) return card.ready;
    const frame = document.createElement('iframe');
    frame.title = 'Day ' + card.day + ': ' + card.entry.title;
    card.frame = frame;
    card.ready = dayPage(card.day).then(html => new Promise((resolve, reject) => {
      if (card.frame !== frame) return reject(new Error('unloaded'));
      card.cancel = () => reject(new Error('unloaded'));
      frame.addEventListener('load', () => {
        const w = frame.contentWindow;
        if (!w || !w.__tableau) return reject(new Error('day-' + card.day + ' did not start'));
        w.__tableau.step(0); // the first frame, drawn now (the frame clock starts paused)
        if (!card.still) takeStill(card);
        // a click anywhere in the scene gives it the keys
        w.addEventListener('focus', () => focusCard(card));
        w.addEventListener('pointerdown', () => { if (card.state !== 'running') run(card); }, true);
        resolve(w);
      }, { once: true });
      frame.srcdoc = srcdoc(card.day, html);
      card.stage.append(frame);
    }));
    card.ready.catch(err => { if (err.message !== 'unloaded') console.error(err); });
    return card.ready;
  }
  function takeStill(card) {
    const w = card.frame.contentWindow, doc = w.document, c = doc.getElementById('c');
    const fr = card.frame.getBoundingClientRect(), r = c.getBoundingClientRect();
    card.still = {
      src: c.toDataURL(),
      bg: getComputedStyle(doc.documentElement).getPropertyValue('--paper').trim() || '#121726',
      // where the picture sits in the frame, as fractions, so the still lines up with the live scene
      box: [r.left / fr.width, r.top / fr.height, r.width / fr.width, r.height / fr.height],
    };
    showStill(card);
  }
  function showStill(card) {
    const s = card.still;
    card.stillEl.textContent = '';
    if (!s) return;
    card.stillEl.style.background = s.bg;
    const img = new Image();
    img.alt = 'Day ' + card.day + ', first frame';
    img.src = s.src;
    Object.assign(img.style, { left: s.box[0] * 100 + '%', top: s.box[1] * 100 + '%', width: s.box[2] * 100 + '%', height: s.box[3] * 100 + '%' });
    card.stillEl.append(img);
  }
  async function run(card) {
    card.want = true;
    let w;
    try { w = await mount(card); } catch { return; }
    if (!card.want || !card.frame) return;
    card.stillEl.hidden = true;
    card.playButton.hidden = true;
    if (w.TableauSound) w.TableauSound.muted = !soundOn;
    w.__embed.resume();
    setState(card, 'running');
  }
  function pause(card) {
    card.want = false;
    if (!card.frame || card.state !== 'running') return;
    const w = card.frame.contentWindow;
    if (w && w.__embed) w.__embed.pause();
    if (w && w.TableauSound) w.TableauSound.muted = true; // its loops stop while it waits
    setState(card, 'paused');
  }
  function unload(card) {
    if (!card.frame) return;
    if (card.cancel) card.cancel();
    card.cancel = null;
    card.frame.remove();
    card.frame = null;
    card.ready = null;
    card.want = false;
    card.played = false;
    card.stillEl.hidden = false;
    card.playButton.hidden = false;
    setState(card, 'still');
  }
  async function replay(card) {
    if (!card.frame) { card.played = true; await run(card); }
    if (!card.frame) return;
    const w = card.frame.contentWindow, b = w.document.getElementById('reset');
    if (b) b.click(); // the scene's own replay (as its button or R): starts it over
    if (card.state !== 'running') run(card);
    card.frame.focus({ preventScroll: true });
  }
  function focusCard(card) {
    for (const c of cards) c.el.classList.toggle('focused', c === card);
  }
  addEventListener('focus', () => focusCard(null));

  /* ---------- what is in view ---------- */
  const inView = new IntersectionObserver(entries => {
    for (const e of entries) {
      const card = built.find(c => c.stage === e.target);
      if (e.intersectionRatio >= .34) run(card);
      else if (card.state === 'running' || card.want) pause(card);
    }
  }, { threshold: [0, .34, .7] });
  const nearby = new IntersectionObserver(entries => {
    for (const e of entries) {
      const card = built.find(c => c.stage === e.target);
      card.near = e.isIntersecting;
      if (!card.near) unload(card);
    }
  }, { rootMargin: '150% 0px' });
  for (const c of built) { inView.observe(c.stage); nearby.observe(c.stage); }

  /* ---------- stills: the first frame of each scene, taken one at a time, nearest first ---------- */
  async function stills() {
    const order = built.slice().sort((a, b) => Math.abs(a.stage.getBoundingClientRect().top) - Math.abs(b.stage.getBoundingClientRect().top));
    for (const card of order) {
      if (card.still) continue;
      try { await mount(card); } catch { continue; }
      // a scene that isn't wanted (not in view, Play not pressed) goes back to its still
      if (!card.want && card.state !== 'running') unload(card);
      await new Promise(r => setTimeout(r, 30));
    }
  }

  /* ---------- sound: one switch for the page, off by default ---------- */
  soundButton.addEventListener('click', () => {
    soundOn = !soundOn;
    soundButton.setAttribute('aria-pressed', String(soundOn));
    soundButton.textContent = soundOn ? 'Sound on' : 'Sound off';
    for (const c of built) {
      const w = c.frame && c.frame.contentWindow;
      if (w && w.TableauSound) w.TableauSound.muted = !soundOn || c.state !== 'running';
    }
  });

  /* ---------- unbuilt days: their card from SCENES.md ---------- */
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  fetch(ROOT + 'SCENES.md').then(r => r.text()).then(text => {
    for (const card of cards) {
      if (!card.plannedEl) continue;
      const start = text.indexOf('<a id="day-' + card.day + '"></a>');
      if (start < 0) continue;
      let end = text.indexOf('<a id="day-', start + 10);
      const rule = text.indexOf('\n---', start);
      if (end < 0 || (rule > 0 && rule < end)) end = rule;
      const lines = text.slice(start, end).split('\n').slice(2).filter(l => l.trim());
      const status = lines.find(l => !l.startsWith('-')) || '';
      const top = lines.filter(l => /^- /.test(l));
      const pick = top.filter(l => /^- \*\*(Space|Characters|Main interaction|Time and light)/.test(l));
      card.plannedEl.innerHTML = `<p class="status">${md(status)}</p><ul>${pick.map(l => '<li>' + md(l.slice(2)) + '</li>').join('')}</ul>`
        + `<details><summary>The whole card</summary><ul>${lines.filter(l => /^\s*- /.test(l)).map(l => '<li' + (/^\s{2,}-/.test(l) ? ' style="margin-left:16px"' : '') + '>' + md(l.replace(/^\s*- /, '')) + '</li>').join('')}</ul></details>`;
    }
  }).catch(err => console.error(err));

  // for the tests, and for poking at the page from the console
  window.__devScenes = {
    cards,
    get stats() {
      return built.map(c => {
        const w = c.frame && c.frame.contentWindow;
        return { day: c.day, state: c.state, mounted: !!c.frame, still: !!c.still, frames: w && w.__embed ? w.__embed.frames : 0 };
      });
    },
    stillsDone: null,
  };
  window.__devScenes.stillsDone = stills();
})();
