/*
 * The sound of it. Nothing is recorded: every note, burst and grain is made
 * here. Letters ring as they land, the countdown ticks, the fireworks fall on
 * the beat, and the tune is Auld Lang Syne.
 */
const Sound = (() => {
  let ctx = null, rig = null, run = null, muted = false, seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);

  /** The raw noise and the echo of the room, made once, before anyone clicks. */
  let raw = null;
  function grit() {
    if (raw) return raw; const rate = 48000, noise = new AudioBuffer({ length: rate * 3, sampleRate: rate }), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    const room = new AudioBuffer({ numberOfChannels: 2, length: Math.round(rate * 3.2), sampleRate: rate }); for (let k = 0; k < 2; k++) { const r = room.getChannelData(k); let low = 0; for (let i = 0; i < r.length; i++) { const u = i / r.length; low += ((rnd() * 2 - 1) - low) * (.65 - .5 * u); r[i] = low * (1 - u) ** 3.2; } }
    return raw = { noise, room };
  }
  setTimeout(() => { try { wake(); } catch {} }, 400);
  /** Starting the audio engine is slow, so it is done early, asleep, while the code is being typed. */
  function wake() { const Make = window.AudioContext || window.webkitAudioContext; if (!Make || ctx) return; ctx = new Make({ sampleRate: 48000 }); rig = build(ctx); rig.out.gain.value = muted ? 0 : .86; }

  /** Noise, a room, and a limiter. The same for the page and for a recording. */
  function build(c) {
    const { noise, room } = grit();
    const out = c.createGain(), limit = c.createDynamicsCompressor(), hall = c.createConvolver(), back = c.createGain(); hall.buffer = room; back.gain.value = .8; out.gain.value = .86;
    limit.threshold.value = -14; limit.ratio.value = 8; limit.attack.value = .004; limit.release.value = .22; hall.connect(back).connect(out); out.connect(limit).connect(c.destination);
    return { c, noise, out, hall };
  }
  /** One performance, so it can be faded out as a whole. */
  function stage(r) { const dry = r.c.createGain(), wet = r.c.createGain(); dry.connect(r.out); wet.connect(r.hall); return { ...r, dry, wet }; }

  function route(s, node, pan, wet) { const p = s.c.createStereoPanner(); p.pan.value = Math.max(-.9, Math.min(.9, pan)); node.connect(p); p.connect(s.dry); if (wet) { const g = s.c.createGain(); g.gain.value = wet; p.connect(g).connect(s.wet); } }
  /** Live, a sound waits in a queue until just before it is due. One that is already past is dropped. */
  function due(s, t, make) { if (s.queue) s.queue.push([t, make]); else if (t >= s.c.currentTime - .25) make(Math.max(t, s.c.currentTime)); }
  function pump(s) { const soon = s.c.currentTime + 1.5; while (s.next < s.queue.length && s.queue[s.next][0] < soon) { const [t, make] = s.queue[s.next++]; if (t >= s.c.currentTime - .25) make(Math.max(t, s.c.currentTime)); } if (s.next >= s.queue.length) clearInterval(s.timer); }
  function tone(s, t, f, long, { type = 'sine', gain = .1, attack = .004, to = 0, glide = 0, pan = 0, wet = .3 } = {}) {
    due(s, t, (t) => { const o = s.c.createOscillator(), g = s.c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + (glide || long));
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + long); o.connect(g); route(s, g, pan, wet); o.start(t); o.stop(t + long + .05); });
  }
  function hiss(s, t, long, { type = 'bandpass', f = 1000, to = 0, q = .8, gain = .1, attack = .004, pan = 0, wet = .2, swell = false } = {}) {
    due(s, t, (t) => { const n = s.c.createBufferSource(), b = s.c.createBiquadFilter(), g = s.c.createGain(); n.buffer = s.noise; n.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + long);
    g.gain.setValueAtTime(.0001, t); if (swell) { g.gain.exponentialRampToValueAtTime(gain, t + long * .92); g.gain.linearRampToValueAtTime(.0001, t + long); } else { g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + long); }
    n.connect(b).connect(g); route(s, g, pan, wet); n.start(t, rnd() * 2); n.stop(t + long + .05); });
  }
  /** A small struck bell, the voice of the letters and of the tune. */
  function bell(s, t, m, gain, long = 1.6, pan = 0) { gain *= 1.7; const f = hz(m); tone(s, t, f, long, { gain, pan, wet: .55 }); tone(s, t, f * 2.003, long * .6, { gain: gain * .35, pan, wet: .5 }); tone(s, t, f * 5.4, .16, { gain: gain * .14, pan, wet: .3 }); }
  function pad(s, t, long, notes, gain, dark, bright) {
    gain *= 1.5;
    due(s, t, (t) => { const b = s.c.createBiquadFilter(), g = s.c.createGain(); b.type = 'lowpass'; b.Q.value = .6; b.frequency.setValueAtTime(dark, t); b.frequency.linearRampToValueAtTime(bright, t + long * .7);
    const rise = Math.min(.7, long * .3); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(gain, t + rise); g.gain.setValueAtTime(gain, t + long - .1); g.gain.linearRampToValueAtTime(.0001, t + long + .9);
    for (const m of notes) for (const cents of [-7, 6]) { const o = s.c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = cents; o.connect(b); o.start(t); o.stop(t + long + 1); }
    b.connect(g); route(s, g, 0, .5); });
  }
  function kick(s, t, gain) { tone(s, t, 130, .34, { to: 44, glide: .11, gain, wet: .05 }); hiss(s, t, .02, { type: 'highpass', f: 2500, gain: gain * .16, wet: 0 }); }

  /** A rocket going up, and what it does at the top. */
  function launch(s, t, shell, rise) { const pan = (shell.x - 540) / 620; hiss(s, t, rise, { f: 500, to: 2600, q: 1.6, gain: .055, attack: .12, pan, wet: .35 }); tone(s, t + .05, 520, rise * .92, { to: 1500, gain: .012, attack: .2, pan, wet: .5 }); hiss(s, t, .12, { type: 'lowpass', f: 700, gain: .12, pan }); }
  function burst(s, t, shell, big = 1) {
    const k = Math.min(1.25, shell.size / 290) * big, pan = (shell.x - 540) / 620;
    tone(s, t, 118, .95, { to: 31, glide: .4, gain: .52 * k, pan: pan * .4, wet: .35 }); hiss(s, t, 1.5, { type: 'lowpass', f: 1500, to: 130, gain: .42 * k, pan, wet: .6 }); hiss(s, t, .06, { type: 'highpass', f: 1800, gain: .2 * k, pan, wet: .4 });
    const spit = [10, 0, 46, 24, 34][shell.kind], after = shell.kind === 2 ? .5 : .3; for (let i = 0; i < spit; i++) hiss(s, t + after + rnd() * (shell.kind === 2 ? 2.4 : 1.3), .018 + rnd() * .03, { type: 'highpass', f: 2600 + rnd() * 4200, gain: .02 + .055 * rnd(), pan: pan + (rnd() - .5) * .6, wet: .35 });
  }
  function key(s, t) { hiss(s, t, .028, { f: 1900 + rnd() * 1400, q: 1.4, gain: .09, wet: .04 }); tone(s, t, 190 + rnd() * 50, .035, { gain: .03, wet: 0 }); }

  /** The whole piece, on a clock whose zero is Execute. 120 beats a minute. */
  function score(s, zero, film) {
    const { AT, RISE, shells, letters } = film, at = (t) => zero + t, boom = AT.count + 3 * AT.beat, B = .5;
    const D = [50, 57, 62, 66, 69], A = [45, 57, 61, 64, 69], G = [43, 55, 59, 62, 67], Bm = [47, 54, 59, 62, 66];
    key(s, at(0)); tone(s, at(0), 74, 1.3, { to: 36, gain: .4, wet: .4 });
    // Each letter is a note when it lands; which one depends on where.
    const scale = [62, 64, 66, 69, 71, 74, 76, 78, 81, 83]; letters.forEach((l, i) => { const n = scale[Math.max(0, Math.min(9, Math.floor((l.x + 40) / 90)))]; if (i % 2 === 0) bell(s, at(l.t), n + (i % 5 === 0 ? 12 : 0), .011 + .012 * rnd(), .7, (l.x - 540) / 620); hiss(s, at(l.t), .05, { f: 900 + rnd() * 1800, gain: .035, wet: .15, pan: (l.x - 540) / 620 }); });
    // Sand: the pour, then the city going up.
    hiss(s, at(.6), 3.4, { f: 2600, to: 1100, q: .5, gain: .055, attack: 1.1, wet: .3 }); hiss(s, at(AT.build - 1.2), 6.4, { f: 900, to: 3600, q: .5, gain: .06, attack: 3, wet: .35 });
    pad(s, at(.7), 3.9, [38, 50, 57, 62], .018, 200, 520); pad(s, at(4.7), 1.9, Bm, .022, 320, 800); pad(s, at(6.7), 1.9, G, .026, 420, 1100); pad(s, at(8.7), 3.7, [45, 52, 57, 62, 64], .028, 500, 2200);
    const climb = [[59, 66, 71, 74], [55, 62, 67, 71]]; for (let i = 0; i < 20; i++) { const c = i < 8 ? climb[0] : i < 16 ? climb[1] : [57, 64, 69, 74]; bell(s, at(4.7 + i * .25), c[i % 4] + 12 * (i % 8 > 3), .012 + .0016 * i, .8, Math.sin(i * 1.3) * .5); }
    for (let i = 0; i < 3; i++) { const t = AT.count + i * AT.beat; bell(s, at(t), 69 + 12, .12, 1.4); tone(s, at(t), 92, .6, { to: 52, gain: .42, wet: .4 }); hiss(s, at(t + B), .04, { type: 'highpass', f: 5200, gain: .05 }); }
    hiss(s, at(AT.count), 2.95, { f: 380, to: 5200, q: .7, gain: .15, swell: true, wet: .3 });

    // Midnight. The first burst hangs alone, then the pulse begins and tightens.
    const bars = [D, A, D, G, Bm]; bars.forEach((c, i) => { const t = boom + i * 2; pad(s, at(t), 1.9, c, i ? .036 : .042, 900, 2300 + i * 250); if (i) for (let k = 0; k < 8; k++) tone(s, at(t + k * .25), hz(c[0] - (c[0] > 47 ? 12 : 0)), .22, { type: 'triangle', gain: k % 2 ? .12 : .17, wet: .03 }); for (let k = i ? 0 : 4; k < 8; k++) bell(s, at(t + k * .25), c[1 + (k * 3) % 4] + 12, .02, .6, k % 2 ? .45 : -.45); });
    for (let t = boom + 2; t < boom + 9; t += B) { kick(s, at(t), .42); if (t >= boom + 4) hiss(s, at(t + .25), .05, { type: 'highpass', f: 6500, gain: .05, wet: .1 }); }
    for (let i = 0; i < 8; i++) kick(s, at(boom + 9 + i * .125), .22 + i * .03);
    const tune = (from, notes, gain) => { let t = from; for (const [m, beats] of notes) { bell(s, at(t), m + 12, gain, .7 + beats * .8, .1); tone(s, at(t), hz(m), beats * B + .3, { type: 'triangle', gain: gain * .5, attack: .02, wet: .4 }); t += beats * B; } };
    tune(boom - B, [[57, 1], [62, 1.5], [62, .5], [62, 1], [66, 1], [64, 1.5], [62, .5], [64, 1], [66, 1], [62, 1.5], [62, .5], [66, 1], [69, 1], [71, 3]], .085);
    // Held breath.
    pad(s, at(boom + 10), 1.7, [45, 57, 64, 67], .02, 1600, 300); hiss(s, at(boom + 10), 1.95, { f: 300, to: 6500, q: .7, gain: .17, swell: true, wet: .3 });
    // The last one comes down as words, and the tune comes home.
    const home = AT.write; [[[38, 50, 57, 62, 66], 2], [[45, 57, 61, 64], 2], [[43, 55, 59, 62], 1], [[45, 57, 61, 64], 1], [[38, 50, 57, 62, 66, 69], 5]].reduce((t, [c, long], i) => { pad(s, at(t), long - .1, c, i ? .036 : .05, i === 4 ? 1900 : 2400, i === 4 ? 350 : 1700); return t + long; }, home);
    tune(home - B, [[71, 1], [69, 1.5], [66, .5], [66, 1], [62, 1], [64, 1.5], [62, .5], [64, 1], [66, 1], [62, 1.5], [59, .5], [59, 1], [57, 1], [62, 4]], .095);
    for (let i = 0; i < 26; i++) bell(s, at(home + 3.2 + i * .085), 74 + [0, 2, 4, 7, 9, 12][i % 6] + (i > 13 ? 12 : 0), .009, .9, (i / 13 - 1) * .8);
    hiss(s, at(home + .5), 9, { f: 700, to: 260, q: .4, gain: .03, attack: 2, wet: .4 });

    for (const x of shells) { if (x.at - RISE > 0) launch(s, at(x.at - RISE), x, RISE); burst(s, at(x.at), x, x.at === boom ? 1.35 : x.at === home ? 1.6 : 1); }
  }

  const ready = () => ctx && ctx.state === 'running' && !muted;
  return {
    /** Browsers only allow sound once someone has clicked or typed. */
    unlock() { wake(); if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {}); },
    play(film, clock) { this.unlock(); if (!ctx) return; const me = run = stage(rig), go = () => { if (run !== me) return; me.queue = []; me.next = 0; me.zero = ctx.currentTime - clock(); score(me, ctx.currentTime - clock(), film); me.queue.sort((a, b) => a[0] - b[0]); me.timer = setInterval(() => pump(me), 80); pump(me); }; const settle = () => setTimeout(go, 120); if (ctx.state === 'running') go(); else ctx.resume().then(settle, () => {}); },
    stop() { if (!run) return; const old = run; run = null; clearInterval(old.timer); for (const g of [old.dry, old.wet]) { g.gain.setTargetAtTime(0, ctx.currentTime, .12); setTimeout(() => g.disconnect(), 900); } },
    send(shell, rise) { if (!ready() || !run) return; const now = { ...run, queue: null }; launch(now, ctx.currentTime, shell, rise); burst(now, ctx.currentTime + rise, shell, .7); },
    key() { if (ready()) key(stageOnce(), ctx.currentTime); },
    mute(v) { muted = v; if (rig) rig.out.gain.setTargetAtTime(v ? 0 : .86, ctx.currentTime, .05); },
    get lag() { return run ? ctx.currentTime - run.zero : 0; },
    get state() { return ctx ? ctx.state : 'none'; },
    /** The same piece as samples, for a film. */
    async render(film, long, rate = 48000) { const c = new OfflineAudioContext(2, Math.ceil(long * rate), rate); seed = 7; score(stage(build(c)), 0, film); return c.startRendering(); },
  };
  function stageOnce() { return rig.keys || (rig.keys = stage(rig)); }
})();
window.Sound = Sound;
