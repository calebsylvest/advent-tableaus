'use strict';
// Small sounds for the scenes, made in code with Web Audio: no audio files. Load it before tableau.js; a scene turns
// it on with `sound: { floor, ambience }` (see SCENES.md), and tableau.js plays the footsteps, the story blips and the
// label ticks. A scene plays its own moments with t.sound(name) and t.loop(name, on).
//
// Rules (Caleb, 30 Nov 2026): nothing plays on load, the audio starts on the first key, click or tap; a mute toggle,
// remembered; a low volume and nothing harsh; no music. Mute, and a hidden tab, stop every loop.
//
// One-shots: step (opts.floor: stone, gold, wood, plaster, earth or grass), blip, click, tick, whoosh, angel (a light
// appearing: one of ANGELS, 'bloom' by default; opts.variant picks another), and the scenes' own moments: murmur
// (a crowd's low voices), rustle (cloth, kneeling), lift (a clay lamp taken up), warm (a soft low swell of light),
// horn (a herald's short call across a square), and baa (a sheep on the calendar's map; the calendar loads this
// file for it alone).
// Loops: fire (a low soft crackle), quern (a hand mill turning), and ambience kept barely there: lamp (a faint
// crackle), breeze (air in a court by day), wind (a hillside at night), night (a stable: a lamp, a few crickets).
// Each sound has its own level (a channel), under a master level. DEFAULTS holds the levels Caleb tuned with the
// mixer (mixer.js, only with ?mixer=1 in the address). A mix tuned in the mixer is kept in that browser, but only
// the mixer uses it: without ?mixer=1 everyone hears DEFAULTS. Mute is remembered for everyone.
// For tests: TableauSound.log lists what played ({ name, at }), .loops the loops running, .state the AudioContext's
// state (null before the first gesture). TableauSound.render(name) renders a sound offline to an AudioBuffer.
(() => {
  const SCRIPT = document.currentScript;
  const MASTER = .22, KEY = 'advent-tableaus:muted', MIX_KEY = 'advent-tableaus:mix:2';
  const CHANNELS = {
    master: 'Master', step: 'Footsteps', blip: 'Page blip', click: 'Page click', tick: 'Label tick',
    whoosh: 'Fire whoosh', fire: 'Fire crackle', angel: 'Angel', lamp: 'Ambience', moment: 'Scene moments',
  };
  // the defaults: 1 is each sound as it was made. Tuned by Caleb in the mixer, 30 Nov 2026 (its "Copy settings"
  // gives the values to bake in here): the whoosh and the fire's crackle down, and the angel as a hum that blooms
  const DEFAULTS = {
    levels: { master: 1, step: 1, blip: 1, click: 1, tick: 1, whoosh: .4, fire: .1, angel: 1, lamp: 1, moment: 1 },
    angel: 'bloom',
  };
  const MIXER = new URLSearchParams(location.search).get('mixer') === '1';
  const MAX_LEVEL = 2;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* not remembered */ } },
  };

  let ctx = null, master = null, muted = store.get(KEY) === '1';
  const mix = { levels: { ...DEFAULTS.levels }, angel: DEFAULTS.angel };
  const wanted = new Set();   // loops the scene wants on
  const running = new Map();  // loop name -> { stop(fade) }
  const listeners = new Set();
  const log = [];
  const hidden = () => document.visibilityState === 'hidden';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clampLevel = v => Math.min(MAX_LEVEL, Math.max(0, Number(v) || 0));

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
      // a few crickets far off: short trains of soft chirps, spread out
      crickets: make(9, d => {
        for (let k = 0; k < 7; k++) {
          const at = Math.random() * 8, f = rnd(4000, 4600), amp = rnd(.2, .45);
          for (let p = 0; p < 3; p++) {
            const s0 = Math.floor((at + p * .07) * sr), len = Math.floor(.028 * sr);
            for (let i = 0; i < len && s0 + i < d.length; i++) d[s0 + i] += Math.sin(2 * Math.PI * f * i / sr) * amp * Math.sin(Math.PI * i / len);
          }
        }
      }),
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
  // a swell: rises over `rise`, holds, and falls away by `end` (seconds after t)
  function swell(c, t, peak, rise, hold, end) {
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + rise);
    g.gain.setValueAtTime(peak, t + rise + hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t + end);
    return g;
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
    // a dull soft tap on a plastered floor
    plaster: (c, o, t) => { burst(c, o, t, 'lowpass', rnd(1000, 1250), .8, .3, .002, .05); tone(c, o, 'sine', rnd(130, 150), t, .07, .003, .05); },
    // a swish through grass
    grass: (c, o, t) => burst(c, o, t, 'bandpass', rnd(2800, 3600), .6, .2, .015, .09),
  };
  // a light appearing (Day 1's angel): four ways, all gentle; the mix picks one
  const ANGELS = {
    // a soft major chord that rises in note by note, with a little shimmer above it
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
    // a cluster of small soft bells, struck one after another and left to ring
    chimes: (c, o, t) => {
      const lp = filter(c, 'lowpass', 5200, .4);
      lp.connect(o);
      const notes = [1318.51, 1108.73, 1479.98, 1760, 1318.51, 2217.46, 1661.22];
      notes.forEach((f, k) => {
        const at = t + k * .19 + rnd(0, .05), peak = .07 * (1 - k * .06);
        // a bell: the note, and two quieter partials that die away sooner
        tone(c, lp, 'sine', f, at, peak, .006, 2.6);
        tone(c, lp, 'sine', f * 2.76, at, peak * .22, .004, .9);
        tone(c, lp, 'sine', f * 5.4, at, peak * .08, .003, .35);
      });
    },
    // a warm "ah" of voices swelling in and fading: detuned saws through vowel formants
    choir: (c, o, t) => {
      const lp = filter(c, 'lowpass', 2400, .3), out = swell(c, t, 1, 1.6, 1.2, 5.2);
      out.connect(lp).connect(o);
      const formants = [[730, 6, 1], [1090, 8, .5], [2440, 10, .22]].map(([f, q, g]) => {
        const bp = filter(c, 'bandpass', f, q), gain = c.createGain();
        gain.gain.value = g;
        bp.connect(gain).connect(out);
        return bp;
      });
      const vib = c.createOscillator(), vibDepth = c.createGain();
      vib.frequency.value = 4.6;
      vibDepth.gain.value = 5; // cents
      vib.connect(vibDepth);
      vib.start(t);
      vib.stop(t + 5.4);
      for (const f of [220, 277.18, 329.63, 440]) {
        for (const detune of [-9, 0, 8]) {
          const osc = c.createOscillator(), g = c.createGain();
          osc.type = 'sawtooth';
          osc.frequency.value = f;
          osc.detune.value = detune;
          vibDepth.connect(osc.detune);
          g.gain.value = .055;
          osc.connect(g);
          for (const bp of formants) g.connect(bp);
          osc.start(t);
          osc.stop(t + 5.4);
        }
      }
    },
    // a low hum that opens up and blooms into one bright high tone
    bloom: (c, o, t) => {
      const hum = swell(c, t, .07, 1, .6, 3.6);
      hum.connect(o);
      for (const [f, type] of [[110, 'sine'], [165, 'sine'], [220, 'triangle']]) {
        const osc = c.createOscillator();
        osc.type = type;
        osc.frequency.value = f;
        osc.connect(hum);
        osc.start(t);
        osc.stop(t + 3.7);
      }
      // the bloom: a soft saw whose filter opens from dark to bright
      const saw = c.createOscillator(), lp = filter(c, 'lowpass', 180, 2), g = swell(c, t + .5, .03, 1.2, .3, 3.4);
      saw.type = 'sawtooth';
      saw.frequency.value = 220;
      lp.frequency.setValueAtTime(180, t + .5);
      lp.frequency.exponentialRampToValueAtTime(3200, t + 2);
      lp.frequency.exponentialRampToValueAtTime(900, t + 3.4);
      saw.connect(lp).connect(g).connect(o);
      saw.start(t + .5);
      saw.stop(t + 3.5);
      // the bright tone it opens into, with a slow shimmer of tremolo
      const hi = swell(c, t + 1.4, .05, 1, .8, 5.6), trem = c.createOscillator(), depth = c.createGain(), tg = c.createGain();
      trem.frequency.value = 5;
      depth.gain.value = .25;
      tg.gain.value = .75;
      trem.connect(depth).connect(tg.gain);
      hi.connect(tg).connect(o);
      for (const [f, d] of [[1760, 0], [2637.02, 4]]) {
        const osc = c.createOscillator(), og = c.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        osc.detune.value = d;
        og.gain.value = f > 2000 ? .35 : 1;
        osc.connect(og).connect(hi);
        osc.start(t + 1.4);
        osc.stop(t + 5.7);
      }
      trem.start(t + 1.4);
      trem.stop(t + 5.7);
    },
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
    // a light appearing: the chosen one of ANGELS (opts.variant picks another)
    angel: (c, o, t, opts = {}) => (ANGELS[opts.variant] || ANGELS[mix.angel] || ANGELS.shimmer)(c, o, t),
    // the first sound, kept by name: the angel's rising shimmer
    shimmer: (c, o, t) => ANGELS.shimmer(c, o, t),
    // a few people talking low among themselves, far off: noise through two vowel-ish bands, wavering like syllables
    murmur: (c, o, t) => {
      const s = source(c, buffers(c).white, true), g = swell(c, t, .5, .25, .45, 1.3), wob = c.createGain(), lfo = c.createOscillator(), depth = c.createGain();
      lfo.frequency.value = rnd(4, 6);
      depth.gain.value = .45;
      wob.gain.value = .55;
      lfo.connect(depth).connect(wob.gain);
      for (const [f, q, a] of [[rnd(480, 620), 4, 1], [rnd(950, 1250), 5, .6]]) {
        const bp = filter(c, 'bandpass', f, q), ga = c.createGain();
        ga.gain.value = a;
        bp.frequency.setValueAtTime(f, t);
        bp.frequency.linearRampToValueAtTime(f * rnd(.9, 1.1), t + 1.2);
        s.connect(bp).connect(ga).connect(wob);
      }
      wob.connect(g).connect(o);
      s.start(t, Math.random() * .5);
      s.stop(t + 1.4);
      lfo.start(t);
      lfo.stop(t + 1.4);
    },
    // cloth moving as someone kneels: two soft brushes of noise
    rustle: (c, o, t) => {
      burst(c, o, t, 'bandpass', rnd(1600, 2000), .7, .1, .06, .18);
      burst(c, o, t + .22, 'bandpass', rnd(1300, 1700), .7, .07, .05, .22);
    },
    // a clay lamp taken up: a small soft knock and the flame's breath
    lift: (c, o, t) => {
      tone(c, o, 'triangle', rnd(400, 440), t, .07, .002, .09);
      const s = source(c, buffers(c).white, true), f = filter(c, 'lowpass', 300, .7), g = swell(c, t + .05, .12, .12, .05, .5);
      f.frequency.setValueAtTime(300, t + .05);
      f.frequency.exponentialRampToValueAtTime(1300, t + .3);
      s.connect(f).connect(g).connect(o);
      s.start(t + .05);
      s.stop(t + .6);
    },
    // a sheep on the calendar's map, stirred by a hover or a tap: a short, soft 8-bit "baaa", a square wave warbling
    // (the bleat) through a low filter, sliding down a little; quiet, on the scene moments' channel (v6, 3 Dec)
    baa: (c, o, t) => {
      const osc = c.createOscillator(), lp = filter(c, 'lowpass', 1300, 2.5), g = swell(c, t, .07, .04, .22, .55);
      const wob = c.createOscillator(), depth = c.createGain(), trem = c.createGain(), f = rnd(400, 470);
      osc.type = 'square';
      osc.frequency.setValueAtTime(f * .82, t);
      osc.frequency.linearRampToValueAtTime(f, t + .06);
      osc.frequency.linearRampToValueAtTime(f * .9, t + .55);
      wob.type = 'square';
      wob.frequency.value = rnd(16, 20);
      depth.gain.value = .35;
      trem.gain.value = .65;
      wob.connect(depth).connect(trem.gain);
      osc.connect(lp).connect(trem).connect(g).connect(o);
      for (const n of [osc, wob]) { n.start(t); n.stop(t + .62); }
    },
    // a herald's horn, far off across a square: a short 8-bit call, three notes rising and the last held, a soft square
    // wave through a low filter with a little breath at the start of each note; quiet, on the scene moments' channel
    horn: (c, o, t) => {
      const lp = filter(c, 'lowpass', 1400, .8);
      lp.connect(o);
      for (const [f, at, len] of [[196, 0, .16], [261.63, .2, .16], [329.63, .4, .7]]) {
        const osc = c.createOscillator(), g = swell(c, t + at, .05, .03, len - .1, len + .08);
        osc.type = 'square';
        osc.frequency.setValueAtTime(f * .97, t + at);
        osc.frequency.linearRampToValueAtTime(f, t + at + .05);
        osc.connect(g).connect(lp);
        osc.start(t + at);
        osc.stop(t + at + len + .1);
        burst(c, o, t + at, 'bandpass', f * 4, 1.2, .015, .01, .06);
      }
    },
    // a light warming: a soft low major chord swelling in and away, nothing bright
    warm: (c, o, t) => {
      const lp = filter(c, 'lowpass', 1100, .4), g = swell(c, t, 1, 1.3, .8, 4.6);
      g.connect(lp).connect(o);
      for (const [f, a] of [[110, .05], [220, .04], [277.18, .03], [329.63, .03]]) {
        const osc = c.createOscillator(), og = c.createGain();
        osc.type = 'sine';
        osc.frequency.value = f;
        og.gain.value = a;
        osc.connect(og).connect(g);
        osc.start(t);
        osc.stop(t + 4.7);
      }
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
    // air moving in a court by day: soft noise, rising and falling slowly
    breeze: (c, o) => airLoop(c, o, 420, .09, .12),
    // a hillside at night: lower, slower air
    wind: (c, o) => airLoop(c, o, 300, .06, .16),
    // a hand mill turning: a low grinding rumble that swells with each turn of the stone
    quern: (c, o) => {
      const b = buffers(c), low = source(c, b.brown, true), grit = source(c, b.white, true), turn = c.createGain(), lfo = c.createOscillator(), depth = c.createGain();
      turn.gain.value = .6;
      depth.gain.value = .35;
      lfo.frequency.value = 1.1;
      lfo.connect(depth).connect(turn.gain);
      const lg = c.createGain(), gg = c.createGain();
      lg.gain.value = .22;
      gg.gain.value = .03;
      low.connect(filter(c, 'lowpass', 220, .7)).connect(lg).connect(turn);
      grit.connect(filter(c, 'bandpass', 900, 1.5)).connect(gg).connect(turn);
      turn.connect(o);
      const now = c.currentTime;
      low.start(now, Math.random() * 3);
      grit.start(now, Math.random() * .5);
      lfo.start(now);
      return [low, grit, lfo];
    },
    // a stable at night: the lamp's faint crackle and a few crickets far off
    night: (c, o) => {
      const b = buffers(c), cr = source(c, b.lamp, true), ck = source(c, b.crickets, true), g = c.createGain(), kg = c.createGain();
      g.gain.value = .08;
      kg.gain.value = .05;
      cr.connect(filter(c, 'lowpass', 1500, .5)).connect(g).connect(o);
      ck.connect(kg).connect(o);
      cr.start(c.currentTime, Math.random() * 5);
      ck.start(c.currentTime, Math.random() * 8);
      return [cr, ck];
    },
  };
  function airLoop(c, o, freq, level, rate) {
    const s = source(c, buffers(c).brown, true), bp = filter(c, 'bandpass', freq, .5), g = c.createGain(), lfo = c.createOscillator(), depth = c.createGain();
    g.gain.value = level;
    depth.gain.value = level * .6;
    lfo.frequency.value = rate;
    lfo.connect(depth).connect(g.gain);
    s.connect(bp).connect(g).connect(o);
    s.start(c.currentTime, Math.random() * 3);
    lfo.start(c.currentTime);
    return [s, lfo];
  }
  // which level each sound plays at: the ambience loops share one, and so do the scenes' own moments
  const CHANNEL_OF = { shimmer: 'angel', breeze: 'lamp', wind: 'lamp', night: 'lamp', baa: 'moment', horn: 'moment', murmur: 'moment', rustle: 'moment', lift: 'moment', warm: 'moment', quern: 'moment' };
  const channelOf = name => CHANNEL_OF[name] || name;

  /* ---------- the mix: a gain for each channel, under the master ---------- */
  const mixers = new WeakMap(); // context -> { master, buses: Map(channel -> GainNode) }
  function mixerOf(c, dest) {
    let m = mixers.get(c);
    if (m) return m;
    const top = c.createGain();
    top.gain.value = MASTER * mix.levels.master;
    top.connect(dest || c.destination);
    m = { master: top, buses: new Map() };
    mixers.set(c, m);
    return m;
  }
  function bus(c, channel) {
    const m = mixerOf(c);
    let b = m.buses.get(channel);
    if (!b) {
      b = c.createGain();
      b.gain.value = mix.levels[channel] ?? 1;
      b.connect(m.master);
      m.buses.set(channel, b);
    }
    return b;
  }
  function applyMix() {
    if (!ctx) return;
    const m = mixerOf(ctx);
    m.master.gain.value = MASTER * mix.levels.master;
    for (const [ch, b] of m.buses) b.gain.value = mix.levels[ch] ?? 1;
  }
  function saveMix() {
    const same = Object.keys(DEFAULTS.levels).every(k => mix.levels[k] === DEFAULTS.levels[k]) && mix.angel === DEFAULTS.angel;
    if (MIXER) store.set(MIX_KEY, same ? null : JSON.stringify(mix));
  }
  function loadMix(data) {
    if (!data || typeof data !== 'object') return;
    for (const k of Object.keys(CHANNELS)) if (data.levels && k in data.levels) mix.levels[k] = clampLevel(data.levels[k]);
    if (ANGELS[data.angel]) mix.angel = data.angel;
  }
  // a tuned mix is the mixer's: a visitor (no ?mixer=1) always hears the defaults
  if (MIXER) try { loadMix(JSON.parse(store.get(MIX_KEY) || 'null')); } catch { /* a broken mix: the defaults */ }

  /* ---------- the context ---------- */
  const live = () => !!ctx && !muted && !hidden() && ctx.state === 'running';
  // start a loop's sound; returns a stop(fade) for it
  function loopNodes(name) {
    const g = ctx.createGain(), t = ctx.currentTime;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + .8);
    g.connect(bus(ctx, channelOf(name)));
    const nodes = LOOPS[name](ctx, g);
    return fade => {
      const now = ctx.currentTime;
      g.gain.cancelScheduledValues(now);
      g.gain.setValueAtTime(Math.max(g.gain.value, .0001), now);
      g.gain.linearRampToValueAtTime(0, now + fade);
      for (const n of nodes) n.stop(now + fade + .02);
    };
  }
  function startLoop(name) {
    if (running.has(name) || !LOOPS[name] || !live()) return;
    running.set(name, { stop: loopNodes(name) });
    log.push({ name: 'loop:' + name, at: performance.now() });
  }
  function stopLoops(fade) { for (const r of running.values()) r.stop(fade); running.clear(); }
  function sync() {
    if (live()) for (const n of wanted) startLoop(n);
    else stopLoops(.05);
  }
  const wake = () => (ctx && !muted && !hidden() ? ctx.resume().then(sync, () => {}) : Promise.resolve());
  // the first key, click or tap starts the audio; a later one wakes it if the browser held it back
  function gesture() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = mixerOf(ctx).master;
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
    ONE[name](ctx, bus(ctx, channelOf(name)), ctx.currentTime + .005, opts);
    const e = { name, at: performance.now() };
    if (opts && opts.floor) e.floor = opts.floor;
    if (name === 'angel') e.variant = opts && ANGELS[opts.variant] ? opts.variant : mix.angel;
    log.push(e);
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
    store.set(KEY, muted ? '1' : '0');
    if (ctx) { if (muted) { stopLoops(.05); ctx.suspend().catch(() => {}); } else wake(); }
    for (const fn of listeners) fn(muted);
  }
  // play one channel's sound now, for the mixer: a loop plays for a few seconds unless the scene has it on.
  // A preview turns sound on if it was muted (it's asked for by hand).
  let previewing = null;
  function preview(channel, opts) {
    gesture();
    if (!ctx) return Promise.resolve(false);
    if (muted) setMuted(false);
    return wake().then(() => {
      if (!live()) return false;
      if (LOOPS[channel]) {
        if (running.has(channel)) return true;
        if (previewing) previewing();
        const stop = loopNodes(channel);
        log.push({ name: 'preview:' + channel, at: performance.now() });
        const timer = setTimeout(() => { stop(.5); previewing = null; }, 3500);
        previewing = () => { clearTimeout(timer); stop(.1); previewing = null; };
        return true;
      }
      const name = channel === 'master' || channel === 'step' ? 'step' : channel === 'moment' ? 'warm' : channel;
      return play(name, channel === 'step' || channel === 'master' ? { floor: opts && opts.floor || 'gold' } : opts);
    });
  }

  // render a sound offline, to listen to it outside the page: resolves to an AudioBuffer (at the current mix)
  function render(name, seconds = 2, opts) {
    const sr = 44100, c = new OfflineAudioContext(1, Math.round(sr * seconds), sr);
    mixerOf(c, c.destination);
    if (ONE[name]) ONE[name](c, bus(c, channelOf(name)), .02, opts);
    else if (LOOPS[name]) {
      const g = c.createGain();
      g.gain.setValueAtTime(0.0001, 0);
      g.gain.exponentialRampToValueAtTime(1, .8);
      g.gain.setValueAtTime(1, seconds - .6);
      g.gain.linearRampToValueAtTime(0, seconds - .02);
      g.connect(bus(c, channelOf(name)));
      LOOPS[name](c, g);
    } else return Promise.reject(new Error('No sound ' + name));
    return c.startRendering();
  }

  window.TableauSound = {
    play, loop, render, preview,
    stopAll() { wanted.clear(); if (ctx) stopLoops(.3); },
    get muted() { return muted; },
    set muted(v) { setMuted(v); },
    onMute(fn) { listeners.add(fn); },
    get state() { return ctx ? ctx.state : null; },
    get loops() { return [...running.keys()]; },
    get wanted() { return [...wanted]; },
    // the mix
    channels: { ...CHANNELS },
    angels: Object.keys(ANGELS),
    defaults: JSON.parse(JSON.stringify(DEFAULTS)),
    maxLevel: MAX_LEVEL,
    get levels() { return { ...mix.levels }; },
    get angel() { return mix.angel; },
    set angel(v) { if (ANGELS[v]) { mix.angel = v; saveMix(); } },
    setLevel(channel, v) { if (!(channel in CHANNELS)) return; mix.levels[channel] = clampLevel(v); applyMix(); saveMix(); },
    resetMix() { Object.assign(mix.levels, DEFAULTS.levels); mix.angel = DEFAULTS.angel; applyMix(); saveMix(); },
    get settings() { return { levels: { ...mix.levels }, angel: mix.angel }; },
    // the live gain of a channel's node (master: the master gain), or null before the audio starts
    gainOf(channel) {
      if (!ctx) return null;
      const m = mixerOf(ctx);
      return channel === 'master' ? m.master.gain.value : (m.buses.get(channel) || { gain: { value: mix.levels[channel] } }).gain.value;
    },
    floors: Object.keys(FLOORS),
    sounds: [...Object.keys(ONE), ...Object.keys(LOOPS)],
    log,
  };

  // the mixer, for tuning the levels: only with ?mixer=1 in the address, never for a visitor otherwise
  if (MIXER && SCRIPT) {
    const s = document.createElement('script');
    const url = new URL('mixer.js', SCRIPT.src);
    url.search = new URL(SCRIPT.src).search; // the same ?v= as this file (scripts/stamp-assets.mjs)
    s.src = url.href;
    document.head.append(s);
  }
})();
