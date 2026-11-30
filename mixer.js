'use strict';
// The sound mixer: a small panel for tuning each sound's level and choosing the angel's sound (Caleb, 30 Nov 2026:
// "add mixer ui to the scene that i can use to fine tune the levels of each sound effect"). sound.js loads it only
// with ?mixer=1 in the address, so a visitor never sees it. Changes play live and are kept in this browser for the
// mixer only (without ?mixer=1 the page plays sound.js's DEFAULTS);
// "Copy settings" copies them as JSON, to bake in as sound.js's DEFAULTS. It sits in the bottom-right corner and folds.
(() => {
  const S = window.TableauSound;
  if (!S || document.getElementById('mixer')) return;
  const OPEN_KEY = 'advent-tableaus:mixer-open';
  const read = k => { try { return localStorage.getItem(k); } catch { return null; } };
  const write = (k, v) => { try { localStorage.setItem(k, v); } catch { /* not remembered */ } };
  const NAMES = { shimmer: 'Rising shimmer', chimes: 'Soft chimes', choir: 'Choir swell', bloom: 'Hum to bright tone' };

  const style = document.createElement('style');
  style.textContent = `
#mixer { position: fixed; z-index: 3; right: max(8px, env(safe-area-inset-right)); bottom: max(8px, env(safe-area-inset-bottom));
  width: min(300px, calc(100vw - 16px)); font: 11px/1.3 ui-monospace, Menlo, Consolas, monospace; color: #ece4d2;
  background: #15131b; border: 1px solid #eee8da; box-shadow: 3px 3px 0 #000; }
#mixer button, #mixer select { font: inherit; color: #1c1b19; background: #eee8da; border: 1px solid #1c1b19;
  box-shadow: inset 0 -2px 0 #b9b1a8; padding: 3px 7px 4px; cursor: pointer; border-radius: 0; }
#mixer button:active { box-shadow: none; transform: translateY(1px); }
#mixer button:focus-visible, #mixer select:focus-visible, #mixer input:focus-visible { outline: 2px solid #e2bd6a; outline-offset: 1px; }
#mixer .mx-head { display: flex; width: 100%; justify-content: space-between; align-items: center; min-height: 34px;
  background: #eee8da; text-transform: uppercase; letter-spacing: .08em; box-shadow: none; border: 0; }
#mixer .mx-body { padding: 6px 8px 8px; display: grid; gap: 4px; max-height: calc(100vh - 110px); overflow: auto; }
#mixer[data-open="false"] .mx-body { display: none; }
#mixer .mx-row { display: grid; grid-template-columns: 8.3em 1fr 3em 32px; align-items: center; gap: 6px; min-height: 32px; }
#mixer .mx-row label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#mixer input[type=range] { width: 100%; min-width: 0; height: 28px; margin: 0; accent-color: #e2bd6a; }
#mixer output { text-align: right; font-variant-numeric: tabular-nums; }
#mixer .mx-play { width: 32px; height: 28px; padding: 0; }
#mixer .mx-angel { display: grid; grid-template-columns: 8.3em 1fr 32px; gap: 6px; align-items: center; min-height: 32px; }
#mixer select { width: 100%; min-width: 0; height: 28px; }
#mixer .mx-actions { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 4px; }
#mixer .mx-actions button { min-height: 30px; }
#mixer textarea { width: 100%; height: 5.6em; resize: vertical; font: 10px/1.3 ui-monospace, Menlo, monospace; color: #ece4d2;
  background: #0d0c12; border: 1px solid #4a4656; padding: 4px; }
#mixer .mx-status { min-height: 1.3em; color: #e2bd6a; }
#mixer hr { border: 0; border-top: 1px dashed #4a4656; margin: 4px 0; width: 100%; }`;
  document.head.append(style);

  const panel = document.createElement('section');
  panel.id = 'mixer';
  panel.setAttribute('aria-label', 'Sound mixer');
  const saved = read(OPEN_KEY);
  const open = saved == null ? innerWidth > 600 : saved === '1';
  panel.dataset.open = String(open);

  const head = document.createElement('button');
  head.type = 'button';
  head.className = 'mx-head';
  head.setAttribute('aria-expanded', String(open));
  head.setAttribute('aria-controls', 'mixer-body');
  const headText = () => `<span>Mixer</span><span aria-hidden="true">${panel.dataset.open === 'true' ? '▾' : '▸'}</span>`;
  head.innerHTML = headText();
  head.addEventListener('click', () => {
    const now = panel.dataset.open !== 'true';
    panel.dataset.open = String(now);
    head.setAttribute('aria-expanded', String(now));
    head.innerHTML = headText();
    write(OPEN_KEY, now ? '1' : '0');
  });

  const body = document.createElement('div');
  body.className = 'mx-body';
  body.id = 'mixer-body';
  const rows = new Map();
  for (const [ch, label] of Object.entries(S.channels)) {
    const row = document.createElement('div');
    row.className = 'mx-row';
    const id = 'mx-' + ch;
    row.innerHTML = `<label for="${id}"></label><input type="range" id="${id}" min="0" max="${S.maxLevel}" step="0.05"><output for="${id}"></output>`
      + `<button type="button" class="mx-play"><span aria-hidden="true">▶</span></button>`;
    const [lab, range, out, play] = row.children;
    lab.textContent = label;
    play.setAttribute('aria-label', 'Play ' + label.toLowerCase());
    play.title = 'Play';
    range.dataset.channel = ch;
    range.addEventListener('input', () => { S.setLevel(ch, range.value); show(ch); });
    play.addEventListener('click', () => { S.preview(ch); });
    rows.set(ch, { range, out });
    body.append(row);
    if (ch === 'master') body.append(document.createElement('hr'));
  }
  const show = ch => {
    const { range, out } = rows.get(ch), v = S.levels[ch];
    range.value = String(v);
    out.value = v.toFixed(2);
    range.setAttribute('aria-valuetext', v.toFixed(2));
  };

  // the angel: which sound, with its own play button
  const angel = document.createElement('div');
  angel.className = 'mx-angel';
  angel.innerHTML = '<label for="mx-angel-pick">Angel sound</label><select id="mx-angel-pick"></select>'
    + '<button type="button" class="mx-play" aria-label="Play the angel sound" title="Play"><span aria-hidden="true">▶</span></button>';
  const [, pick, angelPlay] = angel.children;
  for (const a of S.angels) {
    const o = document.createElement('option');
    o.value = a;
    o.textContent = NAMES[a] || a;
    pick.append(o);
  }
  pick.addEventListener('change', () => { S.angel = pick.value; });
  angelPlay.addEventListener('click', () => { S.preview('angel'); });
  body.append(document.createElement('hr'), angel);

  // copy and reset
  const actions = document.createElement('div');
  actions.className = 'mx-actions';
  actions.innerHTML = '<button type="button" class="mx-copy">Copy settings</button><button type="button" class="mx-reset">Reset to defaults</button>';
  const [copy, reset] = actions.children;
  const text = document.createElement('textarea');
  text.readOnly = true;
  text.setAttribute('aria-label', 'Settings as JSON');
  text.spellcheck = false;
  const status = document.createElement('div');
  status.className = 'mx-status';
  status.setAttribute('role', 'status');
  const json = () => JSON.stringify(S.settings, null, 1);
  const say = s => { status.textContent = s; };
  copy.addEventListener('click', async () => {
    text.value = json();
    try {
      await navigator.clipboard.writeText(text.value);
      say('Copied.');
    } catch {
      text.focus();
      text.select();
      let done = false;
      try { done = document.execCommand('copy'); } catch { /* select it for copying by hand */ }
      say(done ? 'Copied.' : 'Select the text below and copy it.');
    }
  });
  reset.addEventListener('click', () => { S.resetMix(); refresh(); say('Back to the defaults.'); });
  body.append(actions, status, text);

  function refresh() {
    for (const ch of rows.keys()) show(ch);
    pick.value = S.angel;
    text.value = json();
  }
  refresh();
  for (const r of rows.values()) r.range.addEventListener('change', () => { text.value = json(); });
  pick.addEventListener('change', () => { text.value = json(); });

  // keys typed in the mixer (arrows on a slider, R, space) stay in the mixer: they don't walk or replay the scene
  for (const type of ['keydown', 'keyup']) panel.addEventListener(type, e => e.stopPropagation());
  panel.append(head, body);
  document.body.append(panel);
})();
