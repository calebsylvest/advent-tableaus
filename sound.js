'use strict';
// Small sounds for the scenes, made in code with Web Audio: no audio files. Load it before tableau.js; a scene turns
// it on with `sound: { floor, ambience }` (see SCENES.md), and tableau.js plays the footsteps, the story blips and the
// label ticks. A scene plays its own moments with t.sound(name) and t.loop(name, on).
//
// Rules (Caleb, 30 Nov 2026): nothing plays on load, the audio starts on the first key, click or tap; a mute toggle,
// remembered; a low volume and nothing harsh; no music. Mute, and a hidden tab, stop every loop.
//
// One-shots: step (opts.floor: stone, gold, wood or earth), blip, click, tick, whoosh, shimmer.
// Loops: fire (a low soft crackle), lamp (a very faint crackle, for ambience).
// For tests: TableauSound.log lists what played ({ name, at }), .loops the loops running, .state the AudioContext's
// state (null before the first gesture). TableauSound.render(name) renders a sound offline to an AudioBuffer.
(() => {
  const MASTER = .22, KEY = 'advent-tableaus:muted';
  const read = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
  const write = v => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* not remembered */ } };

  let ctx = null, master = null, muted = read();
  const wanted = new Set();   // loops the scene wants on
  const running = new Map();  // loop name -> { stop(fade) }
  const listeners = new Set();
  const log = [];
  const hidden = () => document.visibilityState === 'hidden';
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ---------- noise ---------- */
  // buffers are made once per AudioContext (an offline render has its own)
  const cache = new WeakMap();
  function buffers(c) {
    let b = cache.get(c);
    if (b) return b;
    const sr = c.sampleRate;
    const make = (sec, fill) => { const buf = c.createBuffer(1, Math.round(sr * sec), sr); fill(buf.getChannelData(0)); return buf; };
    // crackle: short random pops, a few bigger than the rest; `rate` pops a second
    const crackle = rate => make(6, d => {
      const n = Math.round(rate * d.length / sr);
      for (let k = 0; k < n; k++) {
        const at = Math.floor(Math.random() * (d.length - sr * .02)), big = Math.random() < .15;
        const len = Math.floor(sr * (big ? rnd(.004, .012) : rnd(.001, .004))), amp = big ? rnd(.5, 1) : rnd(.1, .4);
        for (let i = 0; i < len; i++) d[at + i] += (Math.random() * 2 - 1) * amp * Math.pow(1 - i / len, 2);
      }
    });
    b = {
      white: make(1, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }),
      // brown noise: a soft rumble
      brown: make(4, d => { let v = 0; for (let i = 0; i < d.length; i++) { v = (v + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = v * 3.5; } }),
      fire: crackle(16),
      lamp: crackle(3),
    };
    cache.set(c, b);
    return b;
  }
  function source(c, buf, loop) { const s = c.createBufferSource(); s.buffer = buf; s.loop = !!loop; return s; }
  function filter(c, type, freq, q = 1) { const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f; }
  // a gain with a quick rise and an exponential fall
  function env(c, t, peak, attack, decay) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    return g;
  }
  function tone(c, out, type, freq, t, peak, attack, decay, glideTo) {
    const o = c.createOscillator(), g = env(c, t, peak, attack, decay);
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + attack + decay);
    o.connect(g).connect(out);
    o.start(t);
    o.stop(t + attack + decay + .05);
  }
  function burst(c, out, t, type, freq, q, peak, attack, decay) {
    const s = source(c, buffers(c).white), f = filter(c, type, freq, q), g = env(c, t, peak, attack, decay);
    s.connect(f).connect(g).connect(out);
    s.start(t, Math.random() * .5);
    s.stop(t + attack + decay + .05);
  }

  /* ---------- the sounds ---------- */
  const FLOORS = {
    // a dry tap on stone
    stone: (c, o, t) => burst(c, o, t, 'bandpass', rnd(1500, 1900), 1.6, .32, .002, .045),
    // a step on gold-covered boards: a softer tap, a low knock under it and a faint ring
    gold: (c, o, t) => {
      burst(c, o, t, 'bandpass', rnd(1700, 2100), 1.8, .24, .002, .04);
      tone(c, o, 'sine', rnd(190, 220), t, .12, .003, .06);
      tone(c, o, 'sine', rnd(2950, 3150), t, .022, .002, .16);
    },
    // a hollow knock
    wood: (c, o, t) => { burst(c, o, t, 'bandpass', rnd(600, 800), 2, .28, .002, .05); tone(c, o, 'triangle', rnd(150, 175), t, .12, .002, .07); },
    // a soft scuff on earth or grass
    earth: (c, o, t) => burst(c, o, t, 'lowpass', rnd(700, 900), .7, .3, .01, .08),
  };
  const ONE = {
    step: (c, o, t, opts = {}) => (FLOORS[opts.floor] || FLOORS.stone)(c, o, t),
    // a page of the story comes in
    blip: (c, o, t) => tone(c, o, 'sine', 660, t, .07, .006, .09, 760),
    // a page turned by hand (▼)
    click: (c, o, t) => { tone(c, o, 'triangle', 1250, t, .08, .001, .025); burst(c, o, t, 'highpass', 3000, .7, .05, .001, .012); },
    // a name tag shows
    tick: (c, o, t) => tone(c, o, 'sine', 1900, t, .035, .001, .022),
    // a fire catching: a breath of air rising through a filter, and a soft low thump
    whoosh: (c, o, t) => {
      const s = source(c, buffers(c).white, true), f = filter(c, 'bandpass', 260, 1.1), g = c.createGain();
      f.frequency.setValueAtTime(260, t);
      f.frequency.exponentialRampToValueAtTime(1900, t + .55);
      f.frequency.exponentialRampToValueAtTime(700, t + 1.3);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(.42, t + .35);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      s.connect(f).connect(g).connect(o);
      s.start(t);
      s.stop(t + 1.5);
      tone(c, o, 'sine', 90, t + .05, .2, .04, .5, 55);
    },
    // a light appearing: a soft major chord that rises in note by note, with a little shimmer above it
    shimmer: (c, o, t) => {
      const lp = filter(c, 'lowpass', 2600, .5);
      lp.connect(o);
      [[440, 0], [554.37, .18], [659.25, .36], [880, .54]].forEach(([f, d]) => {
        for (const detune of [-4, 4]) {
          const osc = c.createOscillator(), g = c.createGain(), at = t + d;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f * .985, at);
          osc.frequency.exponentialRampToValueAtTime(f, at + .9);
          osc.detune.value = detune;
          g.gain.setValueAtTime(0.0001, at);
          g.gain.exponentialRampToValueAtTime(.045, at + .7);
          g.gain.exponentialRampToValueAtTime(0.0001, at + 3.6);
          osc.connect(g).connect(lp);
          osc.start(at);
          osc.stop(at + 3.7);
        }
      });
      for (let k = 0; k < 9; k++) tone(c, o, 'sine', [1760, 2217.46, 2637.02, 3520][k % 4], t + .25 + k * .22, .012, .02, .5);
    },
  };
  const LOOPS = {
    // a fire burning: a low warm bed and soft crackles
    fire: (c, o) => {
      const b = buffers(c), bed = source(c, b.brown, true), bedG = c.createGain();
      bedG.gain.value = .5;
      bed.connect(filter(c, 'lowpass', 320, .6)).connect(bedG).connect(o);
      const cr = source(c, b.fire, true), crG = c.createGain();
      crG.gain.value = .35;
      cr.connect(filter(c, 'bandpass', 2000, .5)).connect(crG).connect(o);
      bed.start(c.currentTime, Math.random() * 3);
      cr.start(c.currentTime, Math.random() * 5);
      return [bed, cr];
    },
    // a lamp burning across the room: barely there
    lamp: (c, o) => {
      const cr = source(c, buffers(c).lamp, true), g = c.createGain();
      g.gain.value = .1;
      cr.connect(filter(c, 'lowpass', 1500, .5)).connect(g).connect(o);
      cr.start(c.currentTime, Math.random() * 5);
      return [cr];
    },
  };

  /* ---------- the context ---------- */
  const live = () => !!ctx && !muted && !hidden() && ctx.state === 'running';
  function startLoop(name) {
    if (running.has(name) || !LOOPS[name] || !live()) return;
    const g = ctx.createGain(), t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + .8);
    g.connect(master);
    const nodes = LOOPS[name](ctx, g);
    running.set(name, {
      stop(fade) {
        const now = ctx.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(g.gain.value, .0001), now);
        g.gain.linearRampToValueAtTime(0, now + fade);
        for (const n of nodes) n.stop(now + fade + .02);
      },
    });
    log.push({ name: 'loop:' + name, at: performance.now() });
  }
  function stopLoops(fade) { for (const r of running.values()) r.stop(fade); running.clear(); }
  function sync() {
    if (live()) for (const n of wanted) startLoop(n);
    else stopLoops(.05);
  }
  const wake = () => { if (ctx && !muted && !hidden()) ctx.resume().then(sync, () => {}); };
  // the first key, click or tap starts the audio; a later one wakes it if the browser held it back
  function gesture() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = MASTER;
      master.connect(ctx.destination);
      ctx.addEventListener('statechange', sync);
    }
    if (ctx.state === 'suspended') wake();
  }
  for (const type of ['keydown', 'pointerdown', 'pointerup', 'touchend', 'click']) addEventListener(type, gesture, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (hidden()) { stopLoops(.02); ctx.suspend().catch(() => {}); } else wake();
  });

  function play(name, opts) {
    if (!live() || !ONE[name]) return false;
    ONE[name](ctx, master, ctx.currentTime + .005, opts);
    log.push(opts && opts.floor ? { name, floor: opts.floor, at: performance.now() } : { name, at: performance.now() });
    return true;
  }
  function loop(name, on = true) {
    if (on) { wanted.add(name); startLoop(name); return; }
    wanted.delete(name);
    const r = running.get(name);
    if (r) { r.stop(.6); running.delete(name); }
  }
  function setMuted(v) {
    muted = !!v;
    write(muted);
    if (ctx) { if (muted) { stopLoops(.05); ctx.suspend().catch(() => {}); } else wake(); }
    for (const fn of listeners) fn(muted);
  }

  // render a sound offline, to listen to it outside the page: resolves to an AudioBuffer
  function render(name, seconds = 2, opts) {
    const sr = 44100, c = new OfflineAudioContext(1, Math.round(sr * seconds), sr), m = c.createGain();
    m.gain.value = MASTER;
    m.connect(c.destination);
    if (ONE[name]) ONE[name](c, m, .02, opts);
    else if (LOOPS[name]) {
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, 0);
      g.gain.exponentialRampToValueAtTime(1, .8);
      g.gain.setValueAtTime(1, seconds - .6);
      g.gain.linearRampToValueAtTime(0, seconds - .02);
      g.connect(m);
      LOOPS[name](c, g);
    } else return Promise.reject(new Error('No sound ' + name));
    return c.startRendering();
  }

  window.TableauSound = {
    play, loop, render,
    stopAll() { wanted.clear(); if (ctx) stopLoops(.3); },
    get muted() { return muted; },
    set muted(v) { setMuted(v); },
    onMute(fn) { listeners.add(fn); },
    get state() { return ctx ? ctx.state : null; },
    get loops() { return [...running.keys()]; },
    get wanted() { return [...wanted]; },
    floors: Object.keys(FLOORS),
    sounds: [...Object.keys(ONE), ...Object.keys(LOOPS)],
    log,
  };
})();
