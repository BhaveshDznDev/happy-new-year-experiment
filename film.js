/*
 * Happy New Year, in sand and code.
 *
 * A black page with a terminal on it. The code in the terminal is this file:
 * newYear() really runs, and its letters are the grains that build the city.
 * Press Execute and the window itself crumbles, and the city forms in the dark
 * where it stood. Each line of fireworks()
 * lights up on the river as its rocket leaves. The picture depends only on the
 * time since Execute, and on where the pointer has pushed the sand.
 */

// ------------------------------------------------------------ the film

function newYear(sand, city, sky) {
  // every letter here becomes sand
  const code = newYear.toString()
  const dune = sand.fall(code)

  city.build('Brooklyn Bridge', dune)
  city.build('Lower Manhattan', dune)

  sky.count(3, 2, 1)
  sky.launch(fireworks)

  sky.write('Happy New Year', 2027)
}

// kind, x, y, size, colour, second it bursts
function fireworks(fire) {
  // midnight, then a breath
  fire('peony',  540, 330, 350, 'gold',  12.7)
  fire('ring',   200, 360, 190, 'ice',   14.7)
  fire('peony',  930, 320, 250, 'coral', 15.7)
  fire('willow', 380, 270, 290, 'gold',  16.7)
  fire('palm',   800, 340, 240, 'rose',  17.7)
  // faster
  fire('peony',  120, 330, 230, 'mint',  18.7)
  fire('double', 560, 290, 290, 'ice',   19.2)
  fire('ring',  1000, 330, 170, 'gold',  19.7)
  fire('palm',   300, 340, 240, 'coral', 20.2)
  fire('peony',  760, 270, 260, 'white', 20.7)
  // and faster
  fire('double', 440, 340, 250, 'rose',  21.2)
  fire('peony', 1010, 380, 200, 'ice',   21.7)
  fire('peony',  150, 370, 210, 'gold',  21.95)
  fire('double', 880, 310, 240, 'coral', 22.2)
  fire('peony',  330, 280, 240, 'mint',  22.45)
  fire('double', 640, 300, 300, 'white', 22.7)
  // the last one comes down as words
  fire('willow', 540, 290, 390, 'gold',  24.7)
}

// ------------------------------------------------------------ the clock

const AT = { crumble: .15, build: 4, count: 9.7, beat: 1, write: 24.7, end: 30.5 };
const SLOW = .7, RISE = 1.6, DUNE = 1205;
const BOOM = AT.count + AT.beat * 3;
const W = 1080, H = 1350, HORIZON = 985, F = 1275, FAR = 1150;
const COLOUR = { gold: [1, .66, .24], coral: [1, .36, .22], ice: [.38, .68, 1], rose: [1, .32, .56], mint: [.35, .95, .66], white: [1, .9, .76] };
const KIND = { peony: 0, ring: 1, willow: 2, palm: 3, double: 4 };
const INK = { code: '#efe2cb', word: '#ff9a76', text: '#ffc861', note: '#8d8171', num: '#8fc4ff' };
const INKS = Object.values(INK);
const CODE_SIZE = 38, CODE_LINE = 46, CODE_X = 62;
/** The Mac's own terminal face where there is one. */
const MONO = 'Menlo, Code, monospace';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const hash = (x, y = 0, s = 0) => {
  let h = Math.imul(x + 1, 0x9e3779b1) ^ Math.imul(y + 1, 0x85ebca6b) ^ Math.imul(s + 7, 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
};
let seed = 2027;
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ------------------------------------------------------------ the model
// Metres. x right, y up, z away from us across the East River. Sizes come
// from the photograph: px() and up() read a place off it at a given depth.

const EYE = [0, 12, 0];
const px = (p, z) => (p - 599) / 1500 * z;
const up = (p, z) => 12 + (735 - p) / 1500 * z;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => add(a, b, -1);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(...a);
const unit = (a) => { const l = len(a) || 1; return a.map((v) => v / l); };
const onScreen = (p) => [540 + F * p[0] / p[2], HORIZON - F * (p[1] - 12) / p[2]];

const model = { faces: [], lines: [], spills: [], dark: [], stone: false };
/** A flat face. skin(u, y, U) gives its brightness, or [brightness, 1] for a lit window. */
function face(a, b, c, d, out, skin, when, dense = 1) {
  let n = unit(cross(sub(b, a), sub(c, a)));
  if (dot(n, out) < 0) n = n.map((v) => -v);
  let flat = sub(b, a); flat[1] = 0; if (len(flat) < .01) flat = sub(c, d);
  const wide = len(flat), along = unit(flat);
  const stone = model.stone;
  model.faces.push({ a, b, c, n, skin, when, dense, from: a, along, wide, stone });
  if (d) model.faces.push({ a, b: c, c: d, n, skin, when, dense, from: a, along, wide, stone });
}
function box(cx, cz, w, d, y0, y1, turn, skin, when, dense) {
  const c = Math.cos(turn), s = Math.sin(turn), X = [c, 0, s], Z = [-s, 0, c];
  const p = (i, j, y) => add(add([cx, y, cz], X, i * w / 2), Z, j * d / 2);
  face(p(-1, -1, y0), p(1, -1, y0), p(1, -1, y1), p(-1, -1, y1), Z.map((v) => -v), skin, when, dense);
  face(p(1, -1, y0), p(1, 1, y0), p(1, 1, y1), p(1, -1, y1), X, skin, when, dense);
  face(p(-1, 1, y0), p(-1, -1, y0), p(-1, -1, y1), p(-1, 1, y1), X.map((v) => -v), skin, when, dense);
  face(p(-1, -1, y1), p(1, -1, y1), p(1, 1, y1), p(-1, 1, y1), [0, 1, 0], () => .5, when, dense);
  // A drawn edge, so each block stands apart from the next.
  for (const [i, j, k, l] of [[-1, -1, 1, -1], [1, -1, 1, 1], [-1, -1, -1, 1]]) line(p(i, j, y1), p(k, l, y1), .85, .25, when, 1.1);
  for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) line(p(i, j, y0), p(i, j, y1), .6, .25, when, .7);
}
const line = (a, b, light, thick, when, dense = 1) => model.lines.push({ a, b, light, thick, when, dense, stone: model.stone });

const edge = (u, U, w = .9) => (u < w || U - u < w ? 1.7 : 1);
const windows = (cw, ch, lit, base, s) => (u, y, U) => {
  const i = Math.floor(u / cw), j = Math.floor(y / ch), a = u / cw - i, b = y / ch - j;
  const pane = a > .2 && a < .8 && b > .25 && b < .8;
  if (pane && hash(i, j, s) < lit) return [1, 1];
  return (pane ? base * .3 : base) * edge(u, U);
};
const stripes = (cw, lit, base, s) => (u, y, U) => {
  const i = Math.floor(u / cw), a = u / cw - i, j = Math.floor(y / 4);
  if (a > .45 && hash(i, j, s) < lit && y / 4 - j > .3) return [.9, 1];
  return (a < .45 ? base * 1.25 : base * .28) * edge(u, U);
};

const models = {
  'Brooklyn Bridge'() {
    const at = [px(475, 268), 0, 268], along = unit([.56, 0, .83]), side = [along[2], 0, -along[0]];
    const place = (u, y, s) => add(add([at[0], y, at[2]], side, u), along, s);
    const deckY = (s) => 49 - Math.max(0, s) * .028 + Math.min(0, s) * .012;
    const when = (p) => { const s = dot(sub(p, at), along); return AT.build + clamp((s + 130) / 480) * 2.4 + p[1] / 96 * .9; };
    const stone = (u, y, U) => {
      const row = Math.floor(y / 2.2), v = y / 2.2 - row, a = (u + (row % 2) * 2.1) / 4.2, h = a - Math.floor(a);
      const joint = v < .2 || h < .09;
      return (joint ? .22 : .72 + .5 * hash(Math.floor(a), row, 3)) * edge(u, U, .5);
    };
    const DENSE = 1.75;
    // A block of the tower: u across the road, s along it.
    const block = (u0, u1, y0, y1, s0, s1, sides = true, skin = stone) => {
      const p = (u, y, s) => place(u, y, s);
      face(p(u0, y0, s0), p(u1, y0, s0), p(u1, y1, s0), p(u0, y1, s0), along.map((v) => -v), sides ? skin : (u, y) => skin(u + u0 + 20, y, 1e3), when, DENSE);
      if (sides) {
        face(p(u1, y0, s0), p(u1, y0, s1), p(u1, y1, s1), p(u1, y1, s0), side, (u, y, U) => { const v = skin(u, y, U); return v * .62; }, when, DENSE);
        face(p(u0, y0, s0), p(u0, y0, s1), p(u0, y1, s1), p(u0, y1, s0), side.map((v) => -v), skin, when, DENSE);
      }
    };
    model.stone = true;
    // Below the road: three piers standing in the water, with walls set back between them.
    for (const [a, b] of [[-18.5, -10], [-3.6, 3.6], [10, 18.5]]) block(a, b, 0, 45, -10.5, 10.5);
    block(-10, -3.6, 0, 45, -7.5, 7.5, false); block(3.6, 10, 0, 45, -7.5, 7.5, false);
    block(-19.5, 19.5, 0, 3, -11.5, 11.5);
    // Above it: three piers and two pointed arches.
    for (const [a, b] of [[-17, -10.7], [-2.3, 2.3], [10.7, 17]]) block(a, b, 45, 90, -8.5, 8.5);
    const arch = (q) => 69 + 14.5 * Math.pow(1 - Math.pow(Math.abs(q), 1.75), .72);
    for (const c of [-6.5, 6.5]) for (let i = 0; i < 24; i++) {
      const q0 = i / 12 - 1, q1 = (i + 1) / 12 - 1, u0 = c + q0 * 4.2, u1 = c + q1 * 4.2, y0 = arch(q0), y1 = arch(q1);
      face(place(u0, y0, -8), place(u1, y1, -8), place(u1, 90, -8), place(u0, 90, -8), along.map((v) => -v), (u, y) => stone(u + u0 + 20, y, 1e3), when, DENSE);
      face(place(u0, y0, -8), place(u1, y1, -8), place(u1, y1, 8), place(u0, y0, 8), [0, -1, 0], () => .3, when, DENSE);
      line(place(u0, y0, -8.2), place(u1, y1, -8.2), 3.4, .25, when, 3);
    }
    // Its crown.
    block(-18, 18, 88, 90.5, -9.5, 9.5, true, () => 1.25);
    block(-17.4, 17.4, 90.5, 94, -9, 9);
    block(-18.6, 18.6, 94, 96, -10, 10, true, () => 1.5);
    // The openings are kept clean: nothing behind shows through, so the arches read from far away.
    for (const c of [-6.5, 6.5]) for (let i = 0; i < 24; i++) { const q0 = i / 12 - 1, q1 = (i + 1) / 12 - 1, u0 = c + q0 * 4.2, u1 = c + q1 * 4.2, a = place(u0, 50, 9), b = place(u1, 50, 9), d = place(u1, arch(q1), 9), e = place(u0, arch(q0), 9); for (const f of [[a, b, d], [a, d, e]]) model.dark.push({ a: f[0], b: f[1], c: f[2], when }); }
    for (const c of [-6.5, 6.5]) for (const k of [-1, 1]) line(place(c + k * 4.2, 50, -8.6), place(c + k * 4.2, 69, -8.6), 2.6, .25, when, 2.4);
    for (const u of [-18.5, -17, 17, 18.5]) line(place(u, Math.abs(u) > 18 ? 0 : 45, Math.abs(u) > 18 ? -10.6 : -8.6), place(u, Math.abs(u) > 18 ? 45 : 90, Math.abs(u) > 18 ? -10.6 : -8.6), 2.4, .25, when, 2);
    for (const [y, k] of [[88, 18], [94, 18.6], [96, 18.6]]) line(place(-k, y, -10.2), place(k, y, -10.2), 3, .25, when, 2.4);
    model.stone = false;
    // The road, in short lengths, with its lattice rail.
    for (let s = -165; s < 420; s += 15) {
      const y = deckY(s), z = deckY(s + 15), skin = (u, v) => { const t = u / 3.6, f = t - Math.floor(t); return f < .16 ? 1.3 : .42; };
      for (const u of [-13, 13]) face(place(u, y - 5, s), place(u, z - 5, s + 15), place(u, z, s + 15), place(u, y, s), side.map((v) => v * Math.sign(u)), skin, when, 1.3);
      face(place(-13, y - 5, s), place(13, y - 5, s), place(13, z - 5, s + 15), place(-13, z - 5, s + 15), [0, -1, 0], () => .16, when, .8);
      for (const u of [13, -13]) {
        for (const [dy, l] of [[.2, 2.2], [-5, 1.5], [3.6, 1.7]]) line(place(u, y + dy, s), place(u, z + dy, s + 15), l, .3, when, 1.7);
        for (let k = 0; k < 15; k += 3) { const a = place(u, y, s + k), b = place(u, y + 3.6, s + k + 3); line(a, b, .8, .12, when, .7); }
      }
      // Lamps along the promenade.
      const lamp = place(13, y + 7, s + 7); model.lines.push({ a: lamp, b: add(lamp, [0, .5, 0]), light: 6, thick: .5, when, dense: 26, lamp: 1 });
    }
    // Cables: four long curves, hangers, and stays fanned from the top.
    const sag = (s) => deckY(s) + 3 + 43 * Math.pow(1 - Math.min(1, Math.abs(s) / 245), 2);
    for (const u of [-13, -4, 4, 13]) for (let s = -165; s < 242; s += 6) line(place(u, sag(s), s), place(u, sag(s + 6), s + 6), 2, .32, when, Math.abs(u) > 5 ? 2.6 : 1.3);
    for (const u of [-13, 13]) {
      for (let s = -160; s < 236; s += 4.5) if (Math.abs(s) > 10) line(place(u, deckY(s), s), place(u, sag(s), s), .62, .06, when, .8);
      for (let s = 16; s < 135; s += 8) for (const k of [-1, 1]) line(place(u, 93, 8 * k), place(u, deckY(s * k) + 2, s * k), .62, .06, when, .75);
    }
    // The posts where it comes ashore, and the flag.
    for (let s = 95; s < 330; s += 26) for (const u of [-9, 9]) line(place(u, 11, s), place(u, deckY(s) - 5, s), .9, .5, when, 2);
    line(place(3, 96, 0), place(3, 112, 0), 1.6, .16, when, 2);
    model.road = (u, s) => place(u, deckY(s) + 1.2, s);
    for (let q = -150; q < 230; q += 2.5) if (Math.abs(q) > 13) model.spills.push([place(13, deckY(q) - 5, q), .05 + .16 * Math.max(0, Math.sin(q * .09 + 2 * Math.sin(q * .031))) ** 2]);
    for (let q = -18; q <= 18; q += 1.5) model.spills.push([place(q, 94, -10.3), .05]);
    for (let i = 0; i < 9; i++) line(add(place(3, 0, 0), [0, 106.5 + i * .55, 0]), add(place(3, 0, 0), [8.5, 106.5 + i * .55, 0]), i % 2 ? .35 : 1, .1, when, 4), model.lines.at(-1).flag = 1;
  },

  'Lower Manhattan'() {
    const when = (p) => { const [x] = onScreen(p); return AT.build + 1.3 + clamp((x + 200) / 1480) * 2 + clamp(p[1] / 400) * 1.1; };
    // left, right and top of a building in the photograph, and how far away it is
    const tower = (l, r, t, z, skin, { turn = .5, deep = .8, base = 6, dense = 1 } = {}) => {
      const wide = px(r, z) - px(l, z), w = wide / (Math.cos(turn) + deep * Math.abs(Math.sin(turn)));
      box(px((l + r) / 2, z), z + w * deep / 2, w, w * deep, base, up(t, z), turn, skin, when, dense);
      return { x: px((l + r) / 2, z), z: z + w * deep / 2, w, top: up(t, z) };
    };
    tower(-330, -215, 452, 700, windows(5, 5, .2, .55, 81), { turn: .4 });
    tower(-240, -150, 380, 800, stripes(4.4, .14, .75, 82));
    tower(-165, -60, 470, 600, windows(4.4, 4.2, .24, .7, 83), { turn: .35 });
    tower(1250, 1330, 560, 720, windows(5, 5, .22, .6, 84));
    tower(1318, 1420, 500, 760, stripes(4.4, .16, .7, 85), { turn: .4 });
    tower(1400, 1520, 590, 560, windows(4.4, 4, .24, .7, 86), { turn: .3 });
    tower(-60, 40, 330, 760, windows(5, 5, .16, .6, 1));
    tower(88, 224, 241, 800, stripes(4.6, .14, .8, 2), { turn: .62 });
    tower(-30, 100, 360, 600, windows(4.6, 4.2, .2, .75, 3), { turn: .4 });
    tower(229, 322, 353, 780, windows(5, 5, .2, .42, 4), { turn: .55 });
    tower(310, 373, 375, 740, stripes(4, .1, 1, 5));
    tower(95, 234, 410, 560, windows(4, 3.6, .3, .55, 6), { turn: .3 });
    tower(228, 331, 431, 520, windows(4.4, 4, .22, .62, 7), { turn: .35 });
    tower(318, 363, 568, 480, windows(4, 4, .3, .9, 8));
    tower(372, 402, 420, 700, stripes(4, .2, .7, 9));
    tower(408, 452, 362, 820, windows(5, 5, .2, .6, 10));
    tower(455, 520, 470, 760, windows(5, 5, .25, .6, 11));
    tower(584, 650, 490, 720, windows(5, 4.6, .24, .7, 12));
    tower(664, 729, 432, 800, windows(5, 5, .16, .42, 13));
    tower(649, 722, 515, 640, windows(4.6, 4, .26, .8, 14));
    tower(729, 787, 496, 700, stripes(4, .14, 1, 15));
    tower(790, 846, 482, 720, windows(4.6, 4.4, .24, .62, 16));
    tower(588, 672, 588, 500, windows(4, 3.8, .28, .72, 17));
    tower(660, 760, 612, 480, windows(4, 3.8, .28, .6, 18));

    // One World Trade: a square that turns into another square on its way up.
    { const z = 1000, x = px(836, z), top = up(180, z), low = 70, h = 26.5, c = [x, 0, z + 26], q = Math.PI / 4, rot = .22;
      const ring = (r, a0, y) => [0, 1, 2, 3].map((i) => [c[0] + r * Math.cos(a0 + i * 2 * q), y, c[2] + r * Math.sin(a0 + i * 2 * q)]);
      const A = ring(h * 1.414, q + rot, low), B = ring(h * 1.02, rot, top), G = ring(h * 1.414, q + rot, 6);
      const glass = (k) => (u, y, U) => { const j = Math.floor(y / 5), i = Math.floor(u / 4); if (hash(i, j, 40 + k) < .1) return [.75, 1]; return k * (y / 5 - j < .25 ? .95 : .42); };
      for (let i = 0; i < 4; i++) {
        const n = (i + 1) % 4, mid = (...p) => { const m = p.reduce((s, v) => add(s, v), [0, 0, 0]).map((v) => v / p.length); return [m[0] - c[0], 0, m[2] - c[2]]; };
        face(A[i], A[n], B[n], null, mid(A[i], A[n]), glass(.7), when, 1.1);
        face(B[i], B[n], A[i], null, mid(B[i], B[n]), glass(1.15), when, 1.1);
        face(G[i], G[n], A[n], A[i], mid(A[i], A[n]), glass(.8), when, 1);
        line(A[i], B[i], 1.9, .35, when, 2.2); line(A[i], B[n], 1.9, .35, when, 2.2); line(B[i], B[n], 2.2, .5, when, 2.4);
      }
      for (let y = 0; y < 3; y++) { const R = ring(17 - y, 0, top + 4 + y * 3); for (let i = 0; i < 4; i++) line(R[i], R[(i + 1) % 4], 1.4, .4, when, 1.8); }
      line([x, top, c[2]], [x, up(38, z), c[2]], 2.4, .7, when, 3.4);
      line([x, up(42, z), c[2]], [x, up(37, z), c[2]], 8, 1.2, when, 14);
    }
    // Eight Spruce Street, rippling.
    { const ripple = (u, y, U) => { const w = Math.sin(u * .42 + 1.5 * Math.sin(y * .035 + u * .1)) * .5 + .5, i = Math.floor(u / 3.2), j = Math.floor(y / 3.4); if (hash(i, j, 60) < .17 && y / 3.4 - j > .35) return [.85, 1]; return (.25 + 1.15 * w) * (y / 3.4 - j < .35 ? 1 : .5) * edge(u, U, .8); };
      tower(890, 985, 166, 800, ripple, { turn: .26, deep: .6, dense: 1.15 }); tower(888, 1000, 338, 797, ripple, { turn: .26, deep: .6 }); }
    // The Woolworth Building and its green crown.
    { const z = 850, s = stripes(3.4, .16, 1.15, 21), b = tower(1003, 1050, 356, z, s, { turn: .4, deep: 1, dense: 1.25 });
      tower(990, 1066, 548, z - 20, s, { turn: .4 });
      let r = b.w * .5, y = b.top;
      for (const [k, h] of [[.72, 9], [.5, 12]]) { box(b.x, b.z, r * 2 * k, r * 2 * k, y, y + h, .4, () => 1.1, when, 1.3); y += h; }
      const tip = [b.x, y + 20, b.z], q = [0, 1, 2, 3].map((i) => [b.x + r * .62 * Math.cos(.4 + Math.PI / 4 + i * Math.PI / 2), y, b.z + r * .62 * Math.sin(.4 + Math.PI / 4 + i * Math.PI / 2)]);
      for (let i = 0; i < 4; i++) { const m = add(q[i], q[(i + 1) % 4]).map((v) => v / 2); face(q[i], q[(i + 1) % 4], tip, null, [m[0] - b.x, .3, m[2] - b.z], () => 1.5, when, 1.6); }
      line(tip, add(tip, [0, 9, 0]), 2, .3, when, 2);
    }
    tower(1050, 1077, 482, 880, stripes(4, .2, .8, 22));
    tower(825, 911, 502, 600, windows(3.8, 3.6, .26, .82, 23), { turn: .3 });
    tower(904, 994, 493, 610, windows(3.8, 3.6, .26, .82, 24), { turn: .3 });
    tower(992, 1072, 548, 640, windows(4.4, 5, .2, .95, 25), { turn: .3 });
    tower(1086, 1130, 583, 700, windows(4, 4, .3, .85, 26));
    tower(1121, 1174, 509, 740, stripes(4, .16, .6, 27));
    tower(1172, 1260, 534, 430, windows(4, 4, .2, .7, 28), { turn: .3 });
    // The waterfront: low roofs, and the drive on its posts.
    for (let i = 0; i < 34; i++) { const l = -330 + i * 56 + hash(i, 1) * 16; if (l < 330 || l > 590) tower(l, l + 34 + hash(i, 2) * 34, 646 + hash(i, 3) * 40, 440, windows(3.4, 3.4, .34, .8, 70 + i), { base: 2, turn: .2 }); }
    for (const [l, r] of [[-330, 356], [592, 1540]]) {
      const z = 392; for (const y of [15, 18.5]) line([px(l, z), y, z], [px(r, z), y, z], .9, .35, when, 1);
      for (let p = l; p < r; p += 26) line([px(p, z), 1, z], [px(p, z), 15, z], .9, .4, when, 1.5);
      line([px(l, 380), 0, 380], [px(r, 380), 0, 380], .8, .5, when, 1);
    }
  },
};

// ------------------------------------------------------------ the crew

const film = { shells: [], digits: [], words: [], code: '' };
const sand = { fall(code) { film.code = code; return { grains: 150000 }; } };
const city = { build(name, dune) { models[name](); film.grains = dune.grains; } };
const sky = {
  count(...n) { film.digits = n.map(String); },
  launch(show) {
    const lines = show.toString().split('\n').filter((l) => l.includes("fire('")).map((l) => l.trim().replace(/ +/g, ' '));
    show((kind, x, y, size, colour, at) => film.shells.push({ kind: KIND[kind], x, y, size, colour: COLOUR[colour], at, text: lines[film.shells.length], row: film.shells.length }));
  },
  write(...words) { film.words = words.map(String); },
};

// ------------------------------------------------------------ shaders

const COMMON = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec4 view, field; uniform sampler2D push; uniform float T, S; uniform vec3 eye; uniform vec4 lamp[8]; uniform vec3 lampC[8];
uint pcg(uint v){ uint s=v*747796405u+2891336453u; uint w=((s>>((s>>28u)+4u))^s)*277803737u; return (w>>22u)^w; }
float rand(uint a, uint b){ return float(pcg(a^pcg(b)))/4294967295.; }
vec2 toNdc(vec2 p){ return p*view.xy+view.zw; }
// Where the pointer has pushed this grain: no two go quite the same way.
vec2 shove(vec2 p, float a, float b){ vec2 d=texture(push,(p-field.xy)*field.zw).xy;
  // Every so often a gust crosses from the left and lifts what it can.
  float front=mod(T,9.5)*330.-900.; float gust=T>9.?exp(-pow((p.x-front-60.*sin(p.y*.012))/120.,2.)):0.; d+=vec2(17.,-9.)*gust*b*b*b; float t=(a-.5)*1.7; return p+mat2(cos(t),sin(t),-sin(t),cos(t))*d*(.25+1.6*b*b); }
float depthOf(float w){ return 1.0202-40.404/w; }
vec3 project(vec3 p){ vec3 q=p-eye; return vec3(540.+${F}.*q.x/q.z, ${HORIZON}.-${F}.*q.y/q.z, q.z); }
float ease(float t){ t=clamp(t,0.,1.); return t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)/2.; }
float sm(float t){ t=clamp(t,0.,1.); return t*t*(3.-2.*t); }
`;
const GRAINS_V = COMMON + `
layout(location=0) in vec3 pos; layout(location=1) in vec3 nor; layout(location=2) in vec4 info;
layout(location=3) in vec3 src; layout(location=4) in vec3 pile;
#ifdef GLYPH
layout(location=5) in vec4 letter; uniform sampler2D prose; uniform int prosy; flat out int glyph; out float turn;
#endif
uniform vec3 inks[5], from; out vec3 col;
void main(){
  float bright=info.x, settle=info.y, r=info.z, kind=info.w; uint id=uint(gl_VertexID);
  float r2=rand(id,1u), r3=rand(id,2u);
  vec3 at3=pos; if(kind>2.5){ float d=pos.x-(-22.2+3.*.829); at3.y+=sin(d*.8-T*5.)*.13*d-.02*d*d; }
  vec3 s=project(at3); vec2 p; float z=depthOf(s.z); float a=1.; vec3 c;
  // Sand is never one colour: ochre, cream, some dark, a few that catch the light.
  float r4=rand(id,3u); vec3 sandC=mix(vec3(.80,.55,.31),vec3(1.,.86,.64),r2); sandC*=r4<.2?.42:r4>.95?1.9:.75+.5*r4;
  vec2 s0=src.xy*from.z+from.xy; float born=src.z, deep=1165.-190.*clamp((born-.3)/1.3,0.,1.), tf=sqrt(max(2.*(deep-s0.y),1.)/1150.);
  // The letter drops as one piece. Some of its sand is shed on the way, the rest when it lands.
  float off=tf*(rand(id,6u)<.12?sqrt(rand(id,7u)):1.), leave=born+off, drop=.28+.5*r2, land=leave+drop; s0+=vec2((fract(born*97.)-.5)*170.*off,575.*off*off); float lift=max(settle-1.95-.3*r3,land+.15), fly=settle-lift;
  float thin=min(1.,S*S); float size=.95+1.15*r3*r3*r3;
#ifdef GLYPH
  glyph=32; turn=0.; size=letter.z; int from_=int(letter.x), to_=int(letter.y), hue=0; bool wall=letter.y>=200.;
  if(wall){ int k=int(letter.y)-200+int(floor(T*(1.1+fract(letter.w*7.3)*1.6)+letter.w*20.)); k=k%prosy; vec2 tx=texelFetch(prose,ivec2(k%256,k/256),0).rg; to_=int(tx.r*255.+.5); hue=int(tx.g*5.+.5); }
  int any=33+int(rand(id,uint(T*13.+r*9.))*93.);
#endif
  if(T<leave){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.; col=vec3(0.); return; }
  vec3 ink=inks[int(pile.z)];
  if(T<lift){
    float u=clamp((T-leave)/drop,0.,1.);
    float u_=1.-(1.-u)*(1.-u); p=mix(s0,pile.xy,u_); p.y-=sin(u*3.14159)*(15.+75.*r3*r3);
    p.x+=sin(u*3.14159)*(r3-.35)*70.;
    c=mix(ink,sandC,sm(u))*mix(.15,.085+.13*r2*r2,sm((T-land)*4.))*thin;
    // the pile never lies quite still
    if(T>land) p+=vec2(sin(T*2.+r*40.),cos(T*2.3+r2*40.))*.7;
    z=-1.;
#ifdef GLYPH
    glyph=T<land?from_:rand(id,uint(T*5.+r*9.))<.12?any:from_; turn=(r2-.5)*9.*u*(1.-sm((T-land)*3.)*.8); c*=.85;
#endif
  } else if(T<settle){
    float u=(T-lift)/fly, e=ease(u); vec2 to=s.xy;
    vec2 mid=mix(pile.xy,to,.5)+vec2(-150.+150.*(r3-.5),-70.-120.*r2);
    p=mix(mix(pile.xy,mid,e),mix(mid,to,e),e);
    float w=sin(3.14159*u);
    p+=w*vec2(sin(p.y*.013+T*2.+r*.8),cos(p.x*.011-T*1.8+r2*.8))*(14.+12.*r3);
    c=sandC*(.05+.10*w*r2)*thin; z=u<.93?-1.:z; size*=1.+.3*w;
    if(kind>.5&&kind<2.5) c*=1.3;
#ifdef GLYPH
    glyph=u<.72?from_:u>.94?to_:any; turn=(r-.5)*4.*w; c*=1.25; size*=1.+.45*w;
#endif
  } else {
    p=s.xy; float age=T-settle;
    vec3 q=pos-eye; float facing=dot(nor,-normalize(q)); if(length(nor)>.5&&facing<.0&&kind<4.5) { gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.; col=vec3(0.); return; }
    float back=sm((s.z-400.)/60.); if(length(nor)<.5) back*=.45; float haze=mix(1.,.15,back);
    float amb=length(nor)<.5?.34:.13+.5*max(0.,dot(nor,normalize(vec3(-.65,.25,-.7))));
    c=sandC*bright*amb*haze*mix(vec3(1.),vec3(.86,.93,1.1),sm((s.z-350.)/700.));
    for(int i=0;i<8;i++){ if(lamp[i].z<.003) continue; vec2 d=lamp[i].xy-p; float dist=length(d);
      float f=length(nor)<.5?.75:max(0.,dot(nor,normalize(vec3(d.x,-d.y,-330.))))+.12;
      c+=bright*lampC[i]*lamp[i].z*f*mix(1.3,1.35,back)/(1.+dist*dist/170000.); }
    if(kind>.5&&kind<2.5){ float on=sm((T-settle-.3-1.6*r2)/.3); float tw=.8+.2*sin(T*(1.+r*2.)+r2*30.);
      c=mix(c*.2,(kind>1.5?vec3(1.,.72,.36)*2.2:mix(vec3(1.,.62,.26),vec3(1.,.8,.5),r))*bright*tw*mix(.95,.42+.4*sm((T-12.7)/2.),kind>1.5?0.:back),on); }
    c*=1.+1.6*exp(-age*5.);
#ifdef GLYPH
    c*=wall?2.1:1.5; if(wall){ vec3 lean=inks[hue]; lean/=dot(lean,vec3(.3333)); c*=mix(vec3(1.),lean,.8)*(hue==3?.55:hue==0?1.:1.35); } glyph=(age<.5&&r2<.7)||rand(id,uint(T*1.7+r*31.))<.012?any:to_; turn=wall?0.:letter.w;
    // Typing runs up the walls: a line of fresh characters, brighter than the rest.
    if(wall){ float run=fract(T*.075+letter.w*.0+floor(p.x/90.)*.37); float at_=mix(1010.,330.,run); c*=1.+2.2*exp(-pow((p.y-at_)/9.,2.)); }
#else
    if(length(nor)>.5&&kind<.5){ float heap=sin(p.x*.021+sin(p.y*.013)*2.)*.5+.5; c*=.42+.5*heap*heap; }
#endif
    // Sand keeps running off the ledges.
    if(kind>4.5){ float k=fract(T*(.22+.1*r2)+r*17.); p.y+=(30.*k+330.*k*k)*(300./s.z)*(.7+.3*r3); p.x+=sin(k*5.+r*6.)*3.+(k*k*58.+k*14.)*(r2-.35); c=sandC*bright*.5*(1.-k)*(1.-k)*sm(k*7.); z=depthOf(s.z-3.); if(p.y>1050.) c*=0.; }
    // a few grains lift off on the wind and come back
    if(r3>.985&&kind<.5){ float k=fract(T*.16+r*9.); p+=vec2(70.*k,-26.*sin(k*3.14)+6.*sin(k*12.)); c*=sin(k*3.14)*1.4; }
  }
  if(T>=settle) c*=mix(1.,min(1.,S),.8); col=c; vec2 was=p; p=shove(p,r,r2); gl_Position=vec4(toNdc(p),z,1.); gl_PointSize=max(size*S,1.15);
#ifdef GLYPH
  turn+=(r-.5)*.09*min(length(p-was),60.); gl_PointSize=max(size*S*1.3,3.);
#endif
}`;
const POINT_F = `#version 300 es
precision highp float; in vec3 col; out vec4 o; void main(){ vec2 d=gl_PointCoord-.5; o=vec4(col*smoothstep(.58,.42,length(d)),1.); }`;

const SOLID_V = COMMON + `layout(location=0) in vec4 pos; out float when; void main(){ vec3 s=project(pos.xyz); when=pos.w; gl_Position=vec4(toNdc(s.xy)*s.z, depthOf(s.z*1.0008+.5)*s.z, s.z); }`;
const SOLID_F = `#version 300 es
precision highp float; in float when; uniform float T; out vec4 o; void main(){ if(T<when-.05) discard; o=vec4(0.,0.,0.,1.); }`;

const ATLAS = `vec4 stamp(sampler2D a, int g, vec2 q, float w){ q=(q-.5)*1.3+.5; float in_=step(.02,min(min(q.x,q.y),min(1.-q.x,1.-q.y))); int k=clamp(g,32,126)-32; return textureLod(a,(vec2(float(k%16),float(k/16))+clamp(q,.02,.98))/vec2(16.,6.),clamp(log2(166.*w)-.6,0.,4.))*in_; }`;
const SKY_F = COMMON + ATLAS + `
in vec2 uv; uniform sampler2D atlas; out vec4 o;
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); uvec2 u=uvec2(ivec2(i)+4096); float a=rand(u.x,u.y),b=rand(u.x+1u,u.y),c=rand(u.x,u.y+1u),d=rand(u.x+1u,u.y+1u); return mix(mix(a,b,f.x),mix(c,d,f.x),f.y); }
float fbm(vec2 p){ return n2(p)*.5+n2(p*2.1+7.)*.27+n2(p*4.3+3.)*.15+n2(p*8.7)*.08; }
void main(){ vec2 p=(uv*2.-1.-view.zw)/view.xy; float on=sm((T-3.)/4.);
  float h=clamp(p.y/${HORIZON}.,0.,1.); vec3 c=mix(vec3(0.),vec3(.0022,.0016,.0014),h*h*h)*on;
  float smoke=fbm(p*.0052+vec2(-T*.09,T*.03)); smoke=smoke*smoke*2.4;
  for(int i=0;i<8;i++){ float d=length(p-lamp[i].xy); c+=lampC[i]*lamp[i].z*(.10*exp(-d*d/90000.)+.045*exp(-d/330.))*(.12+smoke)*.22; }
  // The night is a page as well: smoke and light are set in type, and so are the stars.
  { vec2 cell=vec2(9.5,13.), id=floor(p/cell), m=(id+.5)*cell, q=fract(p/cell); uvec2 h=uvec2(ivec2(id)+500);
    float fog=fbm(m*.006+vec2(-T*.11,T*.045)); fog=sm((fog-.3)*2.3); vec3 light=vec3(0.);
    for(int i=0;i<8;i++){ float d=length(m-lamp[i].xy); light+=lampC[i]*lamp[i].z*(exp(-d*d/70000.)+.35*exp(-d/300.)); }
    float v=max(light.r,max(light.g,light.b))*(.18+fog), n=rand(h.x,h.y+uint(T*7.)); int g=32; vec3 ink=light/(max(light.r,max(light.g,light.b))+.001);
    float a=v*(.75+.5*n); g=a<.07?32:a<.13?46:a<.2?58:a<.28?45:a<.38?61:a<.5?43:a<.66?42:a<.85?35:37; c+=ink*stamp(atlas,g,(q-.5)*.92+.5,1./(11.*S)).r*min(.62,.09+v*.42)*on;
    float st=rand(h.x+9u,h.y); if(st>.988&&g==32){ float tw=.35+.65*pow(.5+.5*sin(T*(.6+2.*fract(st*917.))+st*4000.),3.); int sg=st>.9965?42:st>.993?43:46; c+=vec3(1.,.9,.74)*stamp(atlas,sg,q,1./(11.*S)).r*tw*.42*on*smoothstep(900.,300.,m.y); } }
  c*=smoothstep(${HORIZON + 45}.,${HORIZON - 5}.,p.y);
  // the river takes the light as long broken streaks
  if(p.y>${HORIZON + 20}.){ float y=(p.y-${HORIZON}.)/365.; float rip=n2(vec2(p.x*.012+T*.2,p.y*.16/(.3+y)+T*1.3)); rip=smoothstep(.35,.95,rip);
    vec3 w=vec3(0.); for(int i=0;i<8;i++){ float d=(p.x-lamp[i].x)/(90.+130.*y); w+=lampC[i]*lamp[i].z*exp(-d*d)*.24*(1.-.5*y); } c+=w*rip*smoothstep(${HORIZON + 20}.,${HORIZON + 60}.,p.y); }
  o=vec4(c,1.); }`;
const QUAD_V = `#version 300 es
out vec2 uv; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;

// A shell needs no data: each grain works out its own path from its number.
const SHELL_V = COMMON + `
uniform int say[56], sayN; uniform vec2 at; uniform vec3 tint; uniform float age,R; uniform int kind,seed,J,heads,N; out vec3 col; flat out int glyph; out float turn;
int spark(int k){ int q[16]=int[16](42,43,35,37,123,125,40,41,59,61,60,62,47,38,36,64); return q[((k%16)+16)%16]; }
vec3 dir(uint i){ float z=rand(i,uint(seed)+11u)*2.-1., a=rand(i,uint(seed)+12u)*6.28318, r=sqrt(1.-z*z); return vec3(r*cos(a),r*sin(a),z); }
void main(){
  int i=gl_VertexID/J, j=gl_VertexID%J; uint u=uint(i); float r=rand(u,uint(seed)), r2=rand(u,uint(seed)+1u), r3=rand(uint(gl_VertexID),uint(seed)+2u), r4=rand(uint(gl_VertexID),uint(seed)+3u);
  vec3 d=dir(u); float reach=.86+.14*r, k=2.3, g=46., life=1.9+.7*r, tail=.42; vec3 c=tint;
  if(kind==1){ float a=float(i)/float(N)*6.28318; d=vec3(cos(a),sin(a)*.42,0.); float q=float(seed%7)*.16-.5; d.xy=mat2(cos(q),sin(q),-sin(q),cos(q))*d.xy; reach=.97+.03*r; tail=.3; }
  if(kind==2){ k=1.7; g=92.; life=3.1+.9*r; tail=1.15; reach=.6+.4*r; }
  if(kind==3){ uint b=u%15u; float a=float(b)/15.*6.28318+rand(b,uint(seed))*.3; d=normalize(vec3(cos(a),sin(a),.5*rand(b,9u)))+(dir(u)*.055); reach=.72+.28*rand(b,uint(seed)+5u); k=1.9; g=80.; life=2.3+.5*r; tail=.75; }
  if(kind==4&&r2>.6){ reach=.42+.06*r; c=vec3(1.,.82,.5); }
  float lag=float(j)/float(max(J,1)); lag=lag*tail*(heads==1?.8:1.); if(heads==1){ r3=.5; r4=.5; } float e=age-lag;
  gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.; col=vec3(0.); glyph=0; turn=0.;
  if(e<0.||age>life+tail) return;
  float q=1.-exp(-k*e); vec2 p=at+d.xy*vec2(1.,-1.)*R*reach*q*(1.+.12*d.z); p.y+=g*(e-(1.-exp(-k*e))/k);
  // what the tail leaves behind is sand: it spreads and it falls
  p+=vec2(r3-.5,r4-.5)*(2.+lag*20.); p.y+=lag*lag*34.; p=shove(p,r3,r4);
  float left=clamp(1.-age/life,0.,1.), body=pow(left,.9); if(heads==1) body*=pow(1.-float(j)/float(J),1.6); else body=pow(clamp(1.-(age-lag*.6)/life,0.,1.),1.1)*pow(1.-lag/tail,1.5);
  float late=sm((age/life-.45)/.3); body*=mix(1.,step(.45,rand(u,uint(T*24.)))*1.7,late);
  vec3 hot=mix(c,vec3(1.,.93,.8),exp(-e*4.5)*.85); hot=mix(hot,hot*vec3(1.,.55,.3),sm((age/life-.55)/.4)*.7);
  col=hot*body*(heads==1?2.1:.5)*(1.+2.5*exp(-age*7.));
  float w=${FAR}.; gl_Position=vec4(toNdc(p),depthOf(w),1.);
  gl_PointSize=(heads==1?mix(17.,28.,r2)*(kind==2?.72:1.)*(1.-.45*float(j)/float(J)):mix(1.2,2.2,r3))*S; int gk=int(r*16.)+j*5; if(late>.2) gk+=int(T*14.); glyph=late>.35?spark(gk):say[(i*5+j)%sayN]; if(j>J-2) glyph=46;
}`;
const GLYPH_F = `#version 300 es
precision highp float; in vec3 col; flat in int glyph; in float turn; uniform sampler2D atlas; out vec4 o; ${ATLAS}
void main(){ float w=length(vec2(dFdx(gl_PointCoord.x),dFdy(gl_PointCoord.x))); vec2 q=gl_PointCoord-.5; float c=cos(turn),s=sin(turn); q=mat2(c,-s,s,c)*q+.5; o=vec4(col*stamp(atlas,glyph,q,w).r,1.); }`;
const SHELL_F = `#version 300 es
precision highp float; in vec3 col; flat in int glyph; in float turn; uniform sampler2D atlas; uniform highp int heads; out vec4 o; ${ATLAS}
void main(){ float w=length(vec2(dFdx(gl_PointCoord.x),dFdy(gl_PointCoord.x))); if(heads==1){ o=vec4(col*stamp(atlas,glyph,gl_PointCoord,w).r,1.); } else { vec2 d=gl_PointCoord-.5; o=vec4(col*smoothstep(.56,.3,length(d)),1.); } }`;

const ROCKET_V = COMMON + `
uniform vec2 at; uniform vec3 tint; uniform float age,R; uniform int kind,seed,J,heads,N; out vec3 col; flat out int glyph; out float turn;
int spark(int k){ int q[16]=int[16](42,43,35,37,123,125,40,41,59,61,60,62,47,38,36,64); return q[((k%16)+16)%16]; }
void main(){ int j=gl_VertexID; float r=rand(uint(j),uint(seed)), r2=rand(uint(j),uint(seed)+4u), rise=${RISE};
  gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=1.; col=vec3(0.); glyph=j==0?94:spark(int(r*16.)+int(T*20.)); turn=0.;
  float lag=(heads==1?float(j)/float(N)*.22:r*r*.6), e=age-lag; if(e<0.||e>rise) return;
  float u=e/rise, v=1.-pow(1.-u,1.9); vec2 from=vec2(clamp(at.x,60.,1020.),R); vec2 p=mix(from,at,v); p.x+=sin(u*9.+float(seed))*5.*(1.-u);
  p+=vec2(r-.5,r2-.5)*(2.+lag*(heads==1?110.:46.)); p.y+=lag*lag*90.; p=shove(p,r,r2);
  float f=1.-lag/(heads==1?.24:.62); col=mix(vec3(1.,.72,.38),tint,.35)*f*f*(heads==1?1.7:1.1);
  gl_Position=vec4(toNdc(p),-1.,1.); gl_PointSize=(heads==1?22.*(.6+.5*f):mix(1.4,2.6,r2))*S; }`;

// The countdown and the greeting share one handful of sand.
const WORDS_V = COMMON + `
layout(location=0) in vec4 a; layout(location=1) in vec4 b; out vec3 col;
#ifdef GLYPH
uniform sampler2D prose; uniform int prosy; flat out int glyph; out float turn;
#endif
uniform float count,beat,write,inkN,inkS;
void main(){ uint id=uint(gl_VertexID); float r=rand(id,21u), r2=rand(id,22u), r3=rand(id,23u); vec2 d3=a.xy,d2=a.zw,d1=b.xy,say=b.zw,p; float boom=count+beat*3.; vec3 c=mix(vec3(1.,.78,.46),vec3(1.,.92,.76),r2); float s=1.5, k=.3;
  gl_PointSize=1.; gl_Position=vec4(2.,2.,2.,1.); col=vec3(0.);
  float t0=count-1.15+r*.45;
#ifdef GLYPH
  glyph=32; turn=0.; r3*=.6; float spin=0.;
#endif
  if(T<t0) return;
  if(T<boom){ if(r3>.62) return;
    vec2 from=vec2(540.+(r2-.5)*900.,1060.+260.*r3/.62);  float u=ease((T-t0)/1.05), v=ease((T-count-beat+.2-r*.2)/.5), w=ease((T-count-2.*beat+.2-r*.2)/.5);
    p=mix(from,d3,u); c*=sm((from.y-p.y)/260.); p.x+=sin(u*3.14159)*(r2-.5)*260.; p=mix(p,d2,v); p=mix(p,d1,w);
    float m=sin(3.14159*v)+sin(3.14159*w); p+=m*vec2(cos(r*40.),sin(r*40.))*(20.+80.*r2);
#ifdef GLYPH
    spin=(r-.5)*12.*(m+sin(3.14159*u));
#endif

    float in_=ease((T-boom+.2)/.2); p=mix(p,vec2(540.,330.),in_*.93); c*=inkN*(.35+1.3*r)*(1.+in_*5.);
  } else if(T<write){ return; }
  else { float t=T-write-r*.25; if(t<0.) return; int w=int(r2*3.); vec2 at=vec2(540.,290.);
    float z=r3*2.-1., an=r*251.3, q=(sqrt(1.-z*z)*.7+.3)*mix(.45,1.15,sqrt(rand(id,24u))); vec2 dir=vec2(cos(an),sin(an))*q; vec2 out_=at+dir*vec2(400.,330.)*(1.-exp(-1.7*t)); out_.y+=58.*t*t; out_.x+=sin(t*2.+r*6.)*6.*t;
    float e=ease((t-1.35-.7*r3-.0006*abs(say.x-540.))/2.3); p=mix(out_,say,e);
#ifdef GLYPH
    spin=(r-.5)*14.*(1.-e);
#endif
    p+=sin(3.14159*e)*vec2(sin(p.y*.02+T*2.),cos(p.x*.017+T*2.))*26.;
    c=mix(c*vec3(1.,.8,.55)*.5,c*inkS*(.3+1.5*r3),e); c*=1.+1.4*exp(-pow((T-write-4.3-say.x*.0009)/.16,2.));
    // a slow glint, and dust off the edges
    c*=1.+.9*exp(-pow((say.x+say.y*.3-(T-write-5.)*560.)/70.,2.));
    if(r3>.975&&e>=1.){ float k2=fract(T*.2+r*7.); p+=vec2(90.*k2,30.*k2*k2-8.*sin(k2*9.)); c*=(1.-k2)*1.3; }
    for(int i=0;i<8;i++){ float d=length(lamp[i].xy-p); c+=lampC[i]*lamp[i].z*.10*e/(1.+d*d/60000.); } }
  vec2 was=p; p=shove(p,r,r2); col=c; gl_PointSize=max(s*S*(.75+.6*r2),1.15); gl_Position=vec4(toNdc(p),-1.,1.);
#ifdef GLYPH
  int k_=(gl_VertexID+int(T*1.6+r*3.))%prosy; glyph=rand(id,uint(T*9.))<.03?33+int(r*90.):int(texelFetch(prose,ivec2(k_%256,k_/256),0).r*255.+.5); if(glyph==32||glyph==46||glyph==44) glyph=35;
  turn=spin+(r-.5)*.09*min(length(p-was),60.); gl_PointSize=(T<boom?18.5:10.6)*S*1.3;
#endif
}`;

const TEXT_F = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D tex; out vec4 o; void main(){ vec4 c=texture(tex,vec2(uv.x,1.-uv.y)); o=vec4(c.rgb*c.rgb*1.25,1.); }`;
const DOWN_F = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D tex; uniform vec2 px; out vec4 o; void main(){ vec3 c=texture(tex,uv).rgb*4.; for(int x=-1;x<2;x+=2) for(int y=-1;y<2;y+=2){ c+=texture(tex,uv+vec2(x,y)*px).rgb; } o=vec4(min(c/8.,vec3(8.)),1.); }`;
const UP_F = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D tex; uniform vec2 px; uniform float gain; out vec4 o; void main(){ vec3 c=vec3(0.); for(int x=-1;x<2;x++) for(int y=-1;y<2;y++) c+=texture(tex,uv+vec2(x,y)*px).rgb*float((2-abs(x))*(2-abs(y))); o=vec4(c/16.*gain,1.); }`;
/*
 * The paper, and the black sand on it. Deep down the sand is solid; towards
 * the edge it thins into ripples, then single grains, then a few that the
 * wind carries off. Grains turn from black to brown as they get fewer.
 */
const FINAL_F = COMMON + `
in vec2 uv; uniform sampler2D tex,glow; uniform vec4 box; uniform float css; uniform vec2 reach; out vec4 o;
float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); uvec2 u=uvec2(ivec2(i)+4096); return mix(mix(rand(u.x,u.y),rand(u.x+1u,u.y),f.x),mix(rand(u.x,u.y+1u),rand(u.x+1u,u.y+1u),f.x),f.y); }
vec2 bed(vec2 s, float dens, uint salt, float px){ vec2 b=floor(s-.5); vec2 got=vec2(0.); for(int y=0;y<2;y++) for(int x=0;x<2;x++){ vec2 i=b+vec2(x,y); uvec2 u=uvec2(ivec2(i)+20000); float a=rand(u.x+salt,u.y); if(a>dens) continue; float q=rand(u.x,u.y+salt+3u); vec2 at=i+.5+(vec2(q,rand(u.x+7u,u.y+salt))-.5)*.75; float rad=.24+.36*fract(q*37.), v=smoothstep(rad+px,rad-px,length(s-at)); if(v>got.x) got=vec2(v,fract(q*91.)); } return got; }
void main(){
  vec3 c=texture(tex,uv).rgb+texture(glow,uv).rgb*.13; float l=dot(c,vec3(.3,.55,.15)); c=max(mix(vec3(l),c,1.16),0.);
  vec2 p=(uv*2.-1.-view.zw)/view.xy; p-=texture(push,(p-field.xy)*field.zw).xy*.75;
  vec2 q=abs(p-box.xy)-box.zw+16.; float card=length(max(q,0.))+min(max(q.x,q.y),0.)-16.;
  // The page is the night. Towards its edges the city thins into single grains,
  // and the loose sand around it is lit only by the fireworks.
  vec2 e=(p-vec2(540.,680.))/reach; float n=n2(p*.0034+3.)*.66+n2(p*.0105+9.)*.34, clump=n2(p*.05+40.)*.6+n2(p*.16)*.4, loose=sm((T-.6)/3.);
  float d=(pow(pow(abs(e.x),2.6)+pow(abs(e.y),2.6),.3846)-1.)*560.+(n-.5)*230., dens=smoothstep(120.,-230.,d);
  float bend=n2(p*vec2(.005,.009)+20.)*9.+n2(p*vec2(.019,.03))*1.6, wave=sin(p.y*.17+p.x*.03+bend), crest=.5+.5*wave; crest*=crest;
  float px=.55/(1.02*S/max(css,.001)), ragged=clamp(dens+((clump-.5)*1.1+wave*.16)*dens*(1.-dens)*2.,0.,1.), whole=max(sm((ragged-.5)/.42),smoothstep(1.35,.95,length((p-vec2(540.,300.))/vec2(560.,230.))));
  vec2 A=whole<.999?bed(p*css/1.05,ragged*1.25,0u,px):vec2(1.,0.); c*=mix(A.x*sm(ragged*2.4),1.,whole);
  vec3 light=vec3(.055,.042,.028); for(int i=0;i<8;i++){ if(lamp[i].z<.003) continue; vec2 q_=p-lamp[i].xy; light+=lampC[i]*lamp[i].z*.62/(1.+dot(q_,q_)/190000.); }
  float far=smoothstep(360.,-160.,d)*sm(n*2.6-.55), speck=rand(uint(ivec2(p*css*1.1).x+9000),uint(ivec2(p*css*1.1).y+9000)); speck*=speck; speck*=speck;
  c+=light*vec3(1.,.86,.68)*(.12+crest)*(.06+.5*speck)*far*loose*(.35+.65*clump)*.42;
  if(whole<.98){ vec2 B=bed(p*css/1.35+31.,far*far*.17*(.1+1.8*clump*clump),50u,px*.8), F_=bed((p-vec2(T*19.,7.*sin(T*.5+p.x*.01)))*css/1.5,far*.018,90u,px*.7);
    c+=light*mix(vec3(1.,.80,.55),vec3(1.,.93,.80),B.y)*(B.x*(.35+1.5*B.y*B.y)*(1.-whole)*.62+F_.x*1.3)*loose; }
  c=1.-exp(-c*1.4); c=pow(c,vec3(1./1.75));
  // The window itself: it comes apart grain by grain, from the bottom up.
  if(T<2.6){ vec2 cell=floor(p*css/1.3); float rr=rand(uint(cell.x+9000.),uint(cell.y+9000.)), up_=(p.y-box.y)/box.w*.5+.5, gone=.25+(1.-up_)*.75+rr*.7+n2(p*.02)*.35;
    float fall=max(0.,T-gone); c+=vec3(.0863,.0863,.0941)*step(card,0.)*(1.-sm(fall/.22))*(1.+1.6*sm(fall*8.)); }
  vec3 page=c;
  o=vec4(page,1.); }`;

// ------------------------------------------------------------ setting up

const $ = (id) => document.getElementById(id);
const canvas = $('film'), query = new URLSearchParams(location.search), held = query.has('hold');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: held, powerPreference: 'high-performance' });
let S = 1;
/** How the scene sits on the page: page = scene * k + (x, y), in CSS pixels. */
const map = { k: 1, x: 0, y: 0, dpr: 1 };

function program(vs, fs, define) {
  if (define) vs = vs.replace('#version 300 es', `#version 300 es\n#define ${define}`);
  const p = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const at = {}; return { use: () => gl.useProgram(p), at: (n) => (n in at ? at[n] : (at[n] = gl.getUniformLocation(p, n))) };
}
function buffer(data, sizes) {
  const vao = gl.createVertexArray(), b = gl.createBuffer(), all = sizes.reduce((s, v) => s + v); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  let off = 0; sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, all * 4, off * 4); off += n; }); gl.bindVertexArray(null);
  return { vao, count: data.length / all };
}
function target(w, h, depth) {
  let deep;
  const tex = gl.createTexture(), fbo = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  if (depth) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); deep = r; }
  return { tex, fbo, w, h, deep };
}
const sheet = (w = W, h = H) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

/** The code as characters with a place, a colour and a moment to fall. */
let wide = CODE_SIZE * .6, base0 = 0;
function setCode(code) {
  { const g = sheet(4, 4).getContext('2d'); g.font = `${CODE_SIZE}px ${MONO}`; const m = g.measureText('0'); wide = m.width; base0 = (CODE_LINE - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent; }
  const lines = code.split('\n'), top = (H - lines.length * CODE_LINE) / 2 + 30, step = wide, out = [];
  let n = 0;
  lines.forEach((text, row) => {
    const ink = new Array(text.length).fill(0);
    const paint = (re, k) => { for (const m of text.matchAll(re)) for (let i = 0; i < m[0].length; i++) if (!ink[m.index + i]) ink[m.index + i] = k; };
    paint(/\/\/.*/g, 3); paint(/'[^']*'/g, 2); paint(/\b(function|const)\b/g, 1); paint(/\b\d+\b/g, 4);
    for (let i = 0; i < text.length; i++) { n++; if (text[i] !== ' ') out.push({ c: text[i], row, x: CODE_X + i * step, y: top + row * CODE_LINE, ink: ink[i], at: i, typed: n, falls: Math.fround(AT.crumble + (lines.length - row) * .062 + i * .005 + hash(row, i) * .5) }); }
  });
  out.total = n; out.top = top; out.lines = lines; return out;
}
/** Every inked pixel of some lettering, as places for sand. */
function inkOf(draw) { const c = sheet(), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; draw(g); const d = g.getImageData(0, 0, W, H).data, out = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) { const k = (i - 3) / 4; out.push([k % W, (k / W) | 0]); } return out; }

const duneTop = (x) => { const a = Math.abs(x - 560) / 520, t = a < 1 ? Math.pow(1 - a, 1.1) : 0; return DUNE - 30 - 270 * (.62 * t + .3 * Math.exp(-(((x - 560) / 210) ** 2)) + .1 * Math.exp(-(((x - 350) / 90) ** 2))); };

/**
 * Sets type on a wall: rows of characters that keep to its plane, so the code
 * turns the corner with the building. The grid is the wall's own, in metres.
 */
function typeOn(f, out) {
  if (Math.abs(f.n[1]) > .6) return;
  const z = f.from[2], size = f.stone ? 14 : z < 430 ? 15.5 : 12.5, high = size * .98 * z / F, one = onScreen(add(f.from, f.along)), zero = onScreen(f.from), squash = clamp(Math.abs(one[0] - zero[0]) * z / F, .28, 1), across = size * .64 * z / F / squash;
  const U = (p) => p[0] * f.along[0] + p[2] * f.along[2], [ua, ub, uc] = [U(f.a), U(f.b), U(f.c)], [ya, yb, yc] = [f.a[1], f.b[1], f.c[1]], det = (yb - yc) * (ua - uc) + (uc - ub) * (ya - yc); if (Math.abs(det) < 1e-6) return;
  const u0 = U(f.from);
  for (let j = Math.floor(Math.min(ya, yb, yc) / high); j <= Math.max(ya, yb, yc) / high; j++) for (let i = Math.floor(Math.min(ua, ub, uc) / across); i <= Math.max(ua, ub, uc) / across; i++) {
    const u = (i + .5) * across, y = (j + .5) * high, A = ((yb - yc) * (u - uc) + (uc - ub) * (y - yc)) / det, B = ((yc - ya) * (u - uc) + (ua - uc) * (y - yc)) / det, C = 1 - A - B; if (A < 0 || B < 0 || C < 0) continue;
    const p = [0, 1, 2].map((k) => f.a[k] * A + f.b[k] * B + f.c[k] * C); const [sx, sy] = onScreen(p); if (sx < -330 || sx > 1410 || sy > 1080) continue;
    const s = f.skin(Math.abs(u - u0), y, f.wide), lit = Array.isArray(s), tower = f.stone, v = lit ? s[0] : tower ? 1.15 + .55 * s : Math.max(.34, s); 
    out.push([p, f.n, v * (tower ? .9 + .25 * hash(i, j, 9) : .75 + .5 * hash(i, j, 9)), f.when(p) + rnd() * .9 + .45, lit ? 1 : 0, 200 + ((((-j * 163 + i) % prose.length) + prose.length) % prose.length), size, hash(j, 4)]);
  }
}
/** Lines become the character that leans the same way. */
function typeAlong(list, out) {
  let carry = 0;
  for (const l of list) {
    const a = onScreen(l.a), b = onScreen(l.b), dx = b[0] - a[0], dy = b[1] - a[1], long = Math.hypot(dx, dy); if (l.a[2] < 40) continue;
    const thin = l.light < 1, size = l.lamp ? 23 : l.flag ? 9 : thin ? 9.5 : l.a[2] < 430 ? 15 : 11.5, steep = Math.abs(dy) > Math.abs(dx) * 3.2, flat = Math.abs(dx) > Math.abs(dy) * 1.2, step = size * (steep ? .95 : flat ? .6 : .8) * (thin && !l.flag ? 1.5 : 1);
    if (l.lamp) { out.push([l.a, [0, 0, 0], 3.2, l.when(l.a) + .8, 2, 42, size, 0]); continue; }
    const lean = Math.atan2(dy, dx), tilt = flat ? (Math.abs(lean) > Math.PI / 2 ? lean + Math.PI : lean) : 0;
    const ch = l.flag ? '~' : steep ? '|' : flat ? (l.light > 1.45 ? '=' : '-') : dx * dy < 0 ? '/' : '\\';
    for (carry += long; carry >= step; carry -= step) { const p = add(l.a, sub(l.b, l.a), clamp(1 - (carry - step) / Math.max(long, .01))); const [sx, sy] = onScreen(p); if (sx < -330 || sx > 1410 || sy > 1080) continue; out.push([p, [0, 0, 0], l.light * (thin ? .8 : 1), l.when(p) + rnd() * .7 + .5, l.flag ? 3 : 0, ch.charCodeAt(0), size, -tilt]); }
  }
}

let prose = '', type, sayType, proseTex, chars, grains, solids, words, P, screen, blur, atlasTex, textTex, page, pen;

async function start() {
  await Promise.all([document.fonts.load(`${CODE_SIZE}px Code`), document.fonts.load('600 100px "DM Sans"')]);
  newYear(sand, city, sky);
  chars = setCode(film.code);

  prose = source;

  // Where grains start: on the letters.
  const src = [];
  { const c = sheet(), g = c.getContext('2d', { willReadFrequently: true }); g.font = `${CODE_SIZE}px ${MONO}`; g.fillStyle = '#fff'; for (const k of chars) g.fillText(k.c, k.x, k.y);
    const d = g.getImageData(0, 0, W, H).data; for (const k of chars) for (let y = -32; y < 12; y++) for (let x = 0; x < 23; x++) { const X = Math.round(k.x + x), Y = Math.round(k.y + y); if (d[(Y * W + X) * 4 + 3] > 110) src.push([X, Y, k.falls, k.ink, k.c.charCodeAt(0)]); } }

  // Where they end: spread over the model by how large each face looks.
  const N = film.grains, faces = model.faces.filter((f) => dot(f.n, sub(f.a, EYE)) < 25).map((f) => {
    const [a, b, c] = [f.a, f.b, f.c].map(onScreen), area = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2; return { ...f, m: Math.min(area, 60000) * f.dense * .34 }; });
  const lines = model.lines.map((l) => { const a = onScreen(l.a), b = onScreen(l.b); return { ...l, m: (Math.hypot(a[0] - b[0], a[1] - b[1]) + .3) * l.dense * .55 }; });
  const all = faces.reduce((s, f) => s + f.m, 0) + lines.reduce((s, f) => s + f.m, 0), k = N / all, ends = [];
  const spread = (list, one) => { let carry = 0; for (const f of list) { carry += f.m * k; while (carry >= 1) { carry--; ends.push(one(f)); } } };
  spread(faces, (f) => { let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const p = add(add(f.a, sub(f.b, f.a), u), sub(f.c, f.a), v), d = sub(p, f.from), s = f.skin(Math.abs(d[0] * f.along[0] + d[2] * f.along[2]), p[1], f.wide), lit = Array.isArray(s); return [p, f.n, (lit ? s[0] : s) * (.7 + .6 * rnd()), f.when(p) + rnd() * .6 + .5, lit ? 1 : 0]; });
  spread(lines, (l) => { const j = () => (rnd() + rnd() - 1) * l.thick * 1.7, p = add(add(l.a, sub(l.b, l.a), rnd()), [j(), j(), j()]); return [p, [0, 0, 0], l.light * (.6 + .5 * rnd()), l.when(p) + rnd() * .6 + .5, l.lamp ? 2 : l.flag ? 3 : 0]; });
  // Sand that keeps running off the ledges: from the road, and from the tower's crown.
  for (const [p, dense] of model.spills) for (let i = 0; i < 950 * dense; i++) ends.push([add(p, [(rnd() - .5) * 1.4, rnd() * .5, (rnd() - .5) * 1.4]), [0, 0, 0], .8 + rnd(), 9 + rnd() * 2.5, 5]);
  const letters = []; faces.forEach((f) => typeOn(f, letters)); typeAlong(lines, letters);
  for (const [p, dense] of model.spills) for (let i = 0; i < 14 * dense - .8; i++) letters.push([p, [0, 0, 0], 1.1, 9 + rnd() * 2.5, 5, 33 + rnd() * 90 | 0, 9, rnd() * 3]);
  // The top of the pile leaves first.
  const pack = (ends, more) => {
    ends.sort((a, b) => a[3] - b[3]); const wide = 16 + more;
    const pile = ends.map(() => { const x = 30 + (rnd() + rnd()) / 2 * 1030, top = duneTop(x), y = top + (DUNE - top) * Math.pow(rnd(), .8) + rnd() * 26; return [x, y, (y - top) + rnd() * 110]; }).sort((a, b) => a[2] - b[2]);
    const data = new Float32Array(ends.length * wide);
    ends.forEach(([p, n, bright, settle, kind, ch, size, lean], i) => { const s = src[(rnd() * src.length) | 0]; data.set([...p, ...n, bright, settle, rnd(), kind, s[0] + rnd(), s[1] + rnd(), s[2], pile[i][0], pile[i][1], s[3]], i * wide); if (more) data.set([s[4], ch, size, lean], i * wide + 16); });
    return buffer(data, more ? [3, 3, 4, 3, 3, 4] : [3, 3, 4, 3, 3]);
  };
  grains = pack(ends, 0); type = pack(letters, 4);
  solids = buffer(new Float32Array([...model.faces, ...model.dark].flatMap((f) => [f.a, f.b, f.c].flatMap((p) => [...p, f.when(p) + 1.05]))), [4]);

  // The sand that counts and greets.
  const set = (g, size) => { g.textAlign = 'center'; g.font = `600 ${size}px "DM Sans"`; g.letterSpacing = `${-size * .025}px`; };
  const big = (t) => inkOf((g) => { set(g, 300); g.fillText(t, 540, 435); });
  const sets = film.digits.map(big), say = inkOf((g) => { set(g, 78); g.fillText(film.words.join(' '), 540, 305); });
  const M = 70000, pick = (s) => { const p = s[(rnd() * s.length) | 0]; return [p[0] + rnd(), p[1] + rnd()]; }, wd = new Float32Array(M * 8);
  for (let i = 0; i < M; i++) wd.set([...pick(sets[0]), ...pick(sets[1]), ...pick(sets[2]), ...pick(say)], i * 8);
  // The same words again, a character to a cell.
  { const cells = (list, w, h) => { const n = new Map(); for (const [x, y] of list) { const k = Math.floor(y / h) * 4096 + Math.floor(x / w); n.set(k, (n.get(k) || 0) + 1); } return [...n].filter(([, c]) => c > w * h * .42).map(([k]) => [(k % 4096 + .5) * w, (Math.floor(k / 4096) + .5) * h]); };
    const four = [...sets.map((q) => cells(q, 11.5, 17)), cells(say, 6.6, 8.6)], most = Math.max(...four.map((q) => q.length)), out = new Float32Array(most * 8), away = () => [540 + (rnd() - .5) * 1500, -260 - rnd() * 200];
    for (let i = 0; i < most; i++) out.set(four.flatMap((q) => q[i] || away()), i * 8); sayType = buffer(out, [4, 4]); }
  words = buffer(wd, [4, 4]); words.inkN = .15 * sets[1].length / (M * .62); words.inkS = .24 * say.length / M;

  gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
  P = { grains: program(GRAINS_V, POINT_F), type: program(GRAINS_V, GLYPH_F, 'GLYPH'), sayType: program(WORDS_V, GLYPH_F, 'GLYPH'), solid: program(SOLID_V, SOLID_F), sky: program(QUAD_V, SKY_F), shell: program(SHELL_V, SHELL_F), rocket: program(ROCKET_V, SHELL_F), words: program(WORDS_V, POINT_F), text: program(QUAD_V, TEXT_F), down: program(QUAD_V, DOWN_F), up: program(QUAD_V, UP_F), final: program(QUAD_V, FINAL_F) };
  const texture = (c) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  { const a = sheet(1024, 576), g = a.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 576); g.fillStyle = '#fff'; g.font = '700 78px Menlo, Code, monospace'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    for (let k = 0; k < 95; k++) { const x = (k % 16) * 64 + 32, y = (k >> 4) * 96 + 72; g.save(); g.beginPath(); g.rect(x - 32, y - 72, 64, 96); g.clip(); g.fillText(String.fromCharCode(32 + k), x, y); g.restore(); }
    // Square cells in the shader, so squeeze the tall ones sideways here.
    const b = sheet(2048, 768), h = b.getContext('2d'); h.fillStyle = '#000'; h.fillRect(0, 0, 2048, 768); for (let k = 0; k < 95; k++) h.drawImage(a, (k % 16) * 64, (k >> 4) * 96, 64, 96, (k % 16) * 128 + 23, (k >> 4) * 128 + 2, 82, 124);
    atlasTex = texture(b); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); }
  { const n = prose.length, rows = Math.ceil(n / 256), d = new Uint8Array(rows * 512); for (let i = 0; i < n; i++) { const c = prose.charCodeAt(i); d[i * 2] = c > 31 && c < 127 ? c : 46; d[i * 2 + 1] = tints[i] * 51; } proseTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, proseTex); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, 256, rows, 0, gl.RG, gl.UNSIGNED_BYTE, d); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST); }
  page = sheet(4, 4); pen = page.getContext('2d'); textTex = texture(page); makeField(); fit(); window.ready = true;
  live();
}

// ------------------------------------------------------------ the pointer
// A loose net over the scene. Each knot remembers how far the pointer has
// pushed the sand there, and slowly lets it come back.

const NET = { w: 128, h: 96, x: -460, y: -80, W: 2000, H: 1500 }, pushed = new Float32Array(NET.w * NET.h * 2);
const hand = { x: 0, y: 0, on: false, vx: 0, vy: 0 };
let netTex, stirred = 0;
function makeField() { netTex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, netTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, NET.w, NET.h, 0, gl.RG, gl.FLOAT, pushed); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
function stir(dt) {
  if (hand.on) stirred = 5; else if ((stirred -= dt) < 0) return;
  const R = clamp(74 / map.k, 90, 150), back = Math.exp(-dt * 1.5), go = 1 - Math.exp(-dt * 13);
  for (let j = 0, i = 0; j < NET.h; j++) for (let c = 0; c < NET.w; c++, i += 2) {
    pushed[i] *= back; pushed[i + 1] *= back; if (!hand.on) continue;
    const dx = NET.x + (c + .5) / NET.w * NET.W - hand.x, dy = NET.y + (j + .5) / NET.h * NET.H - hand.y, d = Math.hypot(dx, dy); if (d > R) continue;
    const f = (1 - d / R) ** 1.3, tx = (dx / (d + 6)) * f * R * .85 + hand.vx * f * .07, ty = (dy / (d + 6)) * f * R * .85 + hand.vy * f * .07;
    pushed[i] += (tx - pushed[i]) * go * Math.min(1, f * 2.5); pushed[i + 1] += (ty - pushed[i + 1]) * go * Math.min(1, f * 2.5);
  }
  hand.vx *= .85; hand.vy *= .85;
  gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, netTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, NET.w, NET.h, gl.RG, gl.FLOAT, pushed);
}
const pushAt = (x, y) => { const c = Math.floor((x - NET.x) / NET.W * NET.w), j = Math.floor((y - NET.y) / NET.H * NET.h); return c < 0 || j < 0 || c >= NET.w || j >= NET.h ? -1 : (j * NET.w + c) * 2; };

// ------------------------------------------------------------ the page of code

const FAINT = ".,:;~-=+'", LOW = '()/|1?ijltfrxvnuczj', MID = 'JUYXCLQ0Zmwqpdbkhao', HIGH = '*#%&8$BMW@';
const [source, tints] = (() => {
  // The file as it is written, coloured as an editor would, then set as one long line.
  const raw = [models['Brooklyn Bridge'], newYear, fireworks].map(String).join('\n'), ink = new Uint8Array(raw.length); let text = ''; const kept = [];
  for (const [re, k] of [[/\/\/.*/g, 3], [/'[^'\n]*'/g, 2], [/\b(function|const|let|for|if|of|return|new)\b/g, 1], [/\b\d*\.?\d+\b/g, 4]]) for (const m of raw.matchAll(re)) for (let i = 0; i < m[0].length; i++) if (!ink[m.index + i]) ink[m.index + i] = k;
  for (let i = 0; i < raw.length; i++) { const gap = /\s/.test(raw[i]); if (gap && text.endsWith(' ')) continue; text += gap ? ' ' : raw[i]; kept.push(ink[i]); }
  return [text, kept];
})();
/** Each ink's lean away from grey, for tinting. */
const LEAN = INKS.map((h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), m = (c[0] + c[1] + c[2]) / 3; return c.map((v) => mix(1, v / m, .8) * (h === INK.note ? .72 : 1)); });
const ROWS = Array.from({ length: 11 }, (_, i) => { const d = i / 10; return { y: 1034 + 168 * Math.pow(d, 1.25), size: mix(10, 21, d), from: (i * 977) % 6000, drift: (i % 2 ? 1 : -1) * mix(4, 10, d) }; });
const LANES = [8, 6, 4, 7, 5, 9, 3], LEFT = -300, RIGHT = 1380;
const lay = { x: 0, y: 0, k: 1, box: [0, 0, 0, 0] };

/** How a letter comes down: the same sums as in the shader, so its sand leaves it where it is. */
const driftOf = (k) => { const v = k.falls * 97; return (v - Math.floor(v) - .5) * 170; };
const fallTime = (k) => Math.sqrt(Math.max(2 * (1165 - 190 * clamp((k.falls - .3) / 1.3) - (lay.y + k.y * lay.k)), 1) / 1150);
function drawText(t, lamps, shells) {
  const g = pen; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#000'; g.fillRect(0, 0, page.width, page.height); const D = map.dpr, K = map.k * D;
  if (t < AT.crumble + 4) {
    g.font = `${CODE_SIZE}px ${MONO}`; g.textAlign = 'center';
    for (const k of chars) {
      const a = t - k.falls, long = fallTime(k); if (a > long) continue;
      const u = Math.max(0, a), shake = a < 0 && a > -.22 ? (a + .22) * 9 : 0, turn = (hash(k.typed, 3) - .5) * 5.5 * u + shake * .03 * Math.sin(t * 70 + k.typed), size = lay.k * (1 + .55 * smooth(u / .7)), c = Math.cos(turn) * size * K, z = Math.sin(turn) * size * K;
      const x = lay.x + (k.x + wide / 2) * lay.k + driftOf(k) * u + shake * Math.sin(t * 90 + k.typed), y = lay.y + (k.y - CODE_SIZE * .35) * lay.k + 575 * u * u;
      g.setTransform(c, z, -z, c, map.x * D + x * K, map.y * D + y * K); g.globalAlpha = 1 - smooth((a - long + .07) / .07); g.fillStyle = INKS[k.ink]; g.fillText(k.c, 0, CODE_SIZE * .35);
    }
    g.textAlign = 'left';
    g.globalAlpha = 1;
  }
  g.setTransform(K, 0, 0, K, map.x * D, map.y * D);
  const tick = Math.floor(t * 12);
  // The pile, in characters as well as grains.
  const heap = smooth((t - 1.4) / 1.5) * (1 - smooth((t - 3) / 3.4));
  if (heap > .01) {
    const cw = 12, rh = 17; g.font = '15px Code';
    for (let c = 0; c < W / cw; c++) { const x = c * cw + 2, top = mix(DUNE, duneTop(x), heap); for (let r = 0; r < 20; r++) { const y = DUNE - r * rh, d = y - top; if (d < 0) break; const n = hash(c, r, tick); if (n < .16) continue; const lv = clamp(d / 170 + .1) * (.7 + .5 * n), tier = lv < .14 ? FAINT : lv < .38 ? LOW : lv < .66 ? MID : HIGH; g.fillStyle = `rgba(255,226,182,${(.16 + .62 * lv) * Math.min(1, heap * 2)})`; g.fillText(tier[(hash(c, r, tick + 5) * tier.length) | 0], x, y); } }
  }
  // The river: the source of this film, lit by what is above it.
  const moved = (x, y, n) => { const i = pushAt(x, y); if (i < 0 || Math.abs(pushed[i]) + Math.abs(pushed[i + 1]) < .3) return [x, y]; const f = .5 + .9 * hash(n, 3); return [x + pushed[i] * f, y + pushed[i + 1] * f]; };
  // Cars on the bridge: headlights one way, tail lights the other.
  const open = smooth((t - 8.6) / 1.5);
  if (open > .01) for (let i = 0; i < 34; i++) {
    const way = i % 2 ? 1 : -1, s = (((i * 61.7 + way * t * (9 + hash(i) * 5)) % 480) + 480) % 480 - 150; if (Math.abs(s) < 13) continue;
    const w = model.road(way > 0 ? 9 : 4, s), z = w[2] - eyeNow[2], x = 540 + F * (w[0] - eyeNow[0]) / z, y = HORIZON - F * (w[1] - eyeNow[1]) / z, size = clamp(2100 / z, 5.5, 15); if (x < -300 || x > 1400 || z < 60) continue;
    g.font = `700 ${size}px Code`; g.globalAlpha = open * clamp((330 - s) / 60); g.fillStyle = way > 0 ? '#ff6a4d' : '#fff3d2'; const [mx, my] = moved(x, y, i); g.fillText(way > 0 ? 'o=>' : '<=o', mx, my); g.globalAlpha = 1;
  }
  // The ferry, on its way across.
  const ferry = t > 7 ? { x: ((t - 7) * 11 + 700) % 1700 - 330, y: 1078 + Math.sin(t * 1.1) * 1.6 } : null;
  if (ferry) { g.font = '700 12.5px Code'; ['      _|_', '   __|o o|__', ' _|o o o o o|_', ' \\___________/', '~ ~~  ~~~ ~ ~~ ~'].forEach((row, j) => { g.fillStyle = j === 4 ? '#6d6250' : '#e9d3a6'; g.globalAlpha = smooth((t - 7) / 2) * (j === 4 ? .8 : 1); [...row].forEach((ch, k) => { if (ch === ' ') return; if (ch === 'o') g.fillStyle = hash(k, j, Math.floor(t * .6)) < .85 ? '#ffc861' : '#7a5a2a'; else g.fillStyle = j === 4 ? '#6d6250' : '#e9d3a6'; g.fillText(ch, ...moved(ferry.x - 60 + k * 7.5, ferry.y - 36 + j * 12, k)); }); }); g.globalAlpha = 1; }
  const wet = smooth((t - 4.6) / 3);
  if (wet > .01) {
    const lit = shells.filter((s) => t > s.at - RISE - .8 && t < s.at + 1.3).map((s) => ({ s, lane: LANES[s.row % LANES.length], on: smooth((t - s.at + RISE + .8) / .4) * (1 - smooth((t - s.at - .1) / 1.2)) }));
    ROWS.forEach((row, i) => {
      const step = row.size * .6, n = Math.ceil((RIGHT - LEFT) / step) + 2, move = t * row.drift + 5000, first = Math.floor(move / step), slip = move - first * step; g.font = `${row.size}px Code`;
      const busy = lit.filter((l) => l.lane === i).map((l) => { const w = l.s.text.length * step, x = clamp(clamp(l.s.x, 60, 1020) - w / 2, -40, 1120 - w); return { ...l, x, w }; });
      for (let c = 0; c < n; c++) {
        const x = LEFT + c * step - slip; if (ferry && Math.abs(x - ferry.x) < 74 && i >= 2 && i <= 5) continue; const ch = source[(((first + c + row.from) % source.length) + source.length) % source.length]; if (ch === ' ') continue;
        const wave = .5 + .5 * Math.sin(x * .017 + t * 1.5 + i * 1.9) * Math.sin(x * .006 - t * .8 + i);
        let r = .27, gr = .215, b = .165; const k = .4 + .85 * wave; r *= k; gr *= k; b *= k;
        for (const l of lamps) { const d = (x - l.x + Math.sin(i * 1.7 + t * 1.6) * (8 + i * 4)) / (92 + i * 17), f = l.power * Math.exp(-d * d) * (.2 + 1.15 * wave) * 1.25; r += l.colour[0] * f; gr += l.colour[1] * f; b += l.colour[2] * f; }
        { const q = LEAN[tints[(((first + c + row.from) % source.length) + source.length) % source.length]]; r *= q[0]; gr *= q[1]; b *= q[2]; }
        // the tower stands in the water, so its reflection is dark
        if (i < 6 && x > 330 && x < 545) { r *= .55; gr *= .55; b *= .55; }
        for (const q of busy) if (x > q.x - 20 && x < q.x + q.w + 10) { const o = 1 - q.on; r *= o; gr *= o; b *= o; }
        const up = Math.sin(x * .022 + t * 1.25 + i * 1.3) * (1 + i * .22) + Math.sin(x * .061 - t * 1.9 + i) * .8;
        if (r + gr + b < .03) continue;
        g.fillStyle = `rgb(${Math.min(255, r * wet * 255) | 0},${Math.min(255, gr * wet * 255) | 0},${Math.min(255, b * wet * 255) | 0})`;
        g.fillText(hash(c + first, i, tick >> 1) < .015 ? HIGH[(hash(c, i, tick) * HIGH.length) | 0] : ch, ...moved(x, row.y + up, c + first));
      }
      for (const q of busy) { const hot = Math.exp(-(((t - q.s.at + RISE) / .3) ** 2)), c = q.s.colour; [...q.s.text].forEach((ch, j) => { if (ferry && row.y < 1120 && Math.abs(q.x + j * step - ferry.x) < 66) return; const m = .35 + .65 * hot; g.globalAlpha = q.on; g.fillStyle = `rgb(${mix(c[0], 1, m) * 255 | 0},${mix(c[1], .95, m) * 255 | 0},${mix(c[2], .85, m) * 255 | 0})`; g.fillText(ch, ...moved(q.x + j * step, row.y, j)); }); g.globalAlpha = 1; }
    });
  }
}

// ------------------------------------------------------------ one frame

let eyeNow = [0, 12, 0];
function draw(t) {
  const shells = film.shells.concat(extra), lamps = [];
  for (const s of shells) { const a = (t - s.at) * SLOW; if (a < 0 || a > 4) continue; const slow = s.kind === 2 ? 1 : 1.7, power = (s.size / 330) * (.95 * Math.exp(-a * slow) + 1.5 * Math.exp(-a * 11)) * smooth(a / .05); lamps.push({ x: s.x, y: s.y, power, colour: s.colour }); }
  if (t > AT.write && t < AT.write + 4) { const a = t - AT.write; lamps.push({ x: 540, y: 260, power: 1.4 * Math.exp(-a * 1.1) * smooth(a / .05), colour: COLOUR.gold }); }
  if (t > AT.write + 1.5) lamps.push({ x: 540, y: 300, power: .16 * smooth((t - AT.write - 1.5) / 1.5), colour: COLOUR.gold });
  lamps.sort((a, b) => b.power - a.power); lamps.length = Math.min(8, lamps.length);

  const go = smooth((t - 4) / 26), eye = [mix(-7, 6, go), 12 + 1.5 * go, mix(9, -7, go)];
  eyeNow = eye;
  const L = new Float32Array(32), C = new Float32Array(24); lamps.forEach((l, i) => { L.set([l.x, l.y, l.power, 0], i * 4); C.set(l.colour, i * 3); });
  const cw = canvas.width, ch = canvas.height, vx = 2 * map.k * map.dpr / cw, vy = -2 * map.k * map.dpr / ch;
  const base = (p) => { p.use(); gl.uniform4f(p.at('view'), vx, vy, 2 * map.x * map.dpr / cw - 1, 1 - 2 * map.y * map.dpr / ch); gl.uniform4f(p.at('field'), NET.x, NET.y, 1 / NET.W, 1 / NET.H); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, netTex); gl.uniform1i(p.at('push'), 3); gl.uniform1f(p.at('T'), t); gl.uniform1f(p.at('S'), S); gl.uniform3fv(p.at('eye'), eye); gl.uniform4fv(p.at('lamp'), L); gl.uniform3fv(p.at('lampC'), C); return p; };
  const full = () => { gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  const tex = (p, name, t2, unit_) => { gl.activeTexture(gl.TEXTURE0 + unit_); gl.bindTexture(gl.TEXTURE_2D, t2); gl.uniform1i(p.at(name), unit_); };

  gl.bindFramebuffer(gl.FRAMEBUFFER, screen.fbo); gl.viewport(0, 0, screen.w, screen.h); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); let p = base(P.sky); tex(p, 'atlas', atlasTex, 0); full();

  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); p = base(P.solid); gl.bindVertexArray(solids.vao); gl.drawArrays(gl.TRIANGLES, 0, solids.count);
  gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);

  // Shells stand behind the city, so the towers cut into them.
  p = base(P.shell); tex(p, 'atlas', atlasTex, 0); gl.bindVertexArray(null);
  for (const s of shells) { const a = (t - s.at) * SLOW; if (a < 0 || a > 5.4) continue; gl.uniform2f(p.at('at'), s.x, s.y); gl.uniform3fv(p.at('tint'), s.colour); gl.uniform1f(p.at('age'), a); gl.uniform1f(p.at('R'), s.size); gl.uniform1i(p.at('kind'), s.kind); gl.uniform1i(p.at('seed'), s.row * 131 + 17); s.codes = s.codes || [...s.text.replace(/\s/g, '')].slice(0, 56).map((c) => c.charCodeAt(0)); gl.uniform1iv(p.at('say'), s.codes); gl.uniform1i(p.at('sayN'), s.codes.length);
    const n = s.kind === 1 ? 150 : s.kind === 3 ? 330 : s.kind === 2 ? 420 : 620, J = s.kind === 2 ? 130 : s.kind === 1 ? 70 : 64; gl.uniform1i(p.at('N'), n); gl.uniform1i(p.at('J'), J); gl.uniform1i(p.at('heads'), 0); gl.drawArrays(gl.POINTS, 0, n * J); gl.uniform1i(p.at('heads'), 1); gl.uniform1i(p.at('J'), 6); gl.drawArrays(gl.POINTS, 0, (s.kind === 1 ? 74 : Math.round(n * .5)) * 6); }

  p = base(P.grains); gl.uniform3fv(p.at('inks'), INKS.flatMap((h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2))); gl.bindVertexArray(grains.vao); const inks = INKS.flatMap((h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255) ** 2)); gl.uniform3f(p.at('from'), lay.x, lay.y, lay.k); if (t > 0) gl.drawArrays(gl.POINTS, 0, grains.count);
  p = base(P.type); gl.uniform3fv(p.at('inks'), inks); gl.uniform3f(p.at('from'), lay.x, lay.y, lay.k); tex(p, 'atlas', atlasTex, 0); tex(p, 'prose', proseTex, 4); gl.uniform1i(p.at('prosy'), prose.length); gl.bindVertexArray(type.vao); if (t > 0) gl.drawArrays(gl.POINTS, 0, type.count);

  gl.disable(gl.DEPTH_TEST);
  p = base(P.rocket); tex(p, 'atlas', atlasTex, 0); gl.bindVertexArray(null);
  for (const s of shells) { const a = t - s.at + RISE; if (a < 0 || a > RISE + .7) continue; gl.uniform2f(p.at('at'), s.x, s.y); gl.uniform3fv(p.at('tint'), s.colour); gl.uniform1f(p.at('age'), a); gl.uniform1f(p.at('R'), ROWS[LANES[s.row % LANES.length]].y - 12); gl.uniform1i(p.at('seed'), s.row * 77 + 5); gl.uniform1i(p.at('heads'), 0); gl.drawArrays(gl.POINTS, 0, 1500); gl.uniform1i(p.at('heads'), 1); gl.uniform1i(p.at('N'), 16); gl.drawArrays(gl.POINTS, 0, 16); }
  p = base(P.words); gl.uniform1f(p.at('count'), AT.count); gl.uniform1f(p.at('beat'), AT.beat); gl.uniform1f(p.at('write'), AT.write); gl.uniform1f(p.at('inkN'), words.inkN); gl.uniform1f(p.at('inkS'), words.inkS); gl.bindVertexArray(words.vao); gl.drawArrays(gl.POINTS, 0, words.count);
  p = base(P.sayType); for (const [k, v] of [['count', AT.count], ['beat', AT.beat], ['write', AT.write], ['inkN', .85], ['inkS', .8]]) gl.uniform1f(p.at(k), v); tex(p, 'atlas', atlasTex, 0); tex(p, 'prose', proseTex, 4); gl.uniform1i(p.at('prosy'), prose.length); gl.bindVertexArray(sayType.vao); gl.drawArrays(gl.POINTS, 0, sayType.count);

  drawText(t, lamps, shells); p = base(P.text); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, textTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, page); gl.uniform1i(p.at('tex'), 0); full();

  // Glow.
  gl.disable(gl.BLEND); let from = screen; p = P.down; p.use();
  for (const b of blur) { gl.bindFramebuffer(gl.FRAMEBUFFER, b.fbo); gl.viewport(0, 0, b.w, b.h); tex(p, 'tex', from.tex, 0); gl.uniform2f(p.at('px'), 1 / from.w, 1 / from.h); full(); from = b; }
  gl.enable(gl.BLEND); p = P.up; p.use(); gl.uniform1f(p.at('gain'), .9);
  for (let i = blur.length - 1; i > 0; i--) { const b = blur[i - 1]; gl.bindFramebuffer(gl.FRAMEBUFFER, b.fbo); gl.viewport(0, 0, b.w, b.h); tex(p, 'tex', blur[i].tex, 0); gl.uniform2f(p.at('px'), 1 / blur[i].w, 1 / blur[i].h); full(); }
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); p = base(P.final); gl.uniform4f(p.at('box'), lay.box[0], lay.box[1], lay.box[2], lay.box[3]); gl.uniform1f(p.at('css'), map.k); gl.uniform2f(p.at('reach'), 960, 700); tex(p, 'tex', screen.tex, 0); tex(p, 'glow', blur[0].tex, 1); gl.uniform1f(p.at('T'), t); full();
}
window.drawFrame = draw; window.FILM = AT;

// ------------------------------------------------------------ the page

/** How many pixels to draw. It drops if this machine cannot keep up. */
let budget = 4.2e6, slow = 0;
/** Sizes everything to the window. */
function fit() {
  const w = innerWidth, h = innerHeight; map.dpr = Math.min(+query.get('s') || devicePixelRatio || 1, held ? 4 : Math.sqrt(budget / (w * h)));
  map.k = Math.max(Math.min(h / 1330, w / 1640), Math.min(w / 1200, h / 1330)); map.x = w / 2 - 540 * map.k; map.y = h / 2 - 668 * map.k; S = map.k * map.dpr;
  canvas.width = page.width = Math.round(w * map.dpr); canvas.height = page.height = Math.round(h * map.dpr);
  for (const b of [screen, ...(blur || [])]) if (b) { gl.deleteTexture(b.tex); gl.deleteFramebuffer(b.fbo); if (b.deep) gl.deleteRenderbuffer(b.deep); }
  screen = target(canvas.width, canvas.height, true); blur = [2, 4, 8, 16, 32].map((d) => target(Math.ceil(canvas.width / d), Math.ceil(canvas.height / d)));
  if (began === null) measure();
}
/** Where the terminal and its letters are, in the scene's own terms. */
function measure() {
  const t = $('term').getBoundingClientRect(), c = $('code').getBoundingClientRect(), size = parseFloat(getComputedStyle($('code')).fontSize), k = size / CODE_SIZE;
  const X = (v) => (v - map.x) / map.k, Y = (v) => (v - map.y) / map.k;
  lay.k = k / map.k; lay.x = X(c.left - CODE_X * k); lay.y = Y(c.top + (base0 - chars.top) * k);
  lay.box = [X(t.left + t.width / 2), Y(t.top + t.height / 2), t.width / 2 / map.k, t.height / 2 / map.k];
}

const still = matchMedia('(prefers-reduced-motion: reduce)');
let began = null, now = 0, typing = 0;

// ------------------------------------------------------------ the terminal
// It behaves like the one on a Mac: a login line, commands typed at a human
// pace, code written straight into a file, and a prompt that really listens.

const HOST = 'bhavesh@new-york ~ % ', RUN = 'node new-year.js';
const wait = (ms, me) => new Promise((ok) => { typing = setTimeout(() => ok(me === session), hurry ? 0 : ms); });
let session = 0, hurry = false, typed = '';
const say = (text, where = 'out') => { const p = document.createElement('div'); p.textContent = text; $(where).append(p); $('in').scrollTop = 1e6; };
function title(job) { const t = $('in'), size = parseFloat(getComputedStyle(t).fontSize); $('name').textContent = `bhavesh — ${job} — ${Math.round((t.clientWidth - 12) / (size * wide / CODE_SIZE))}×${Math.round((t.clientHeight - 8) / (size * CODE_LINE / CODE_SIZE))}`; }
function showInput() { Sound.key(); $('input').textContent = typed; $('in').scrollTop = 1e6; }
async function typeCode() {
  clearTimeout(typing); const me = ++session; hurry = still.matches || held; typed = '';
  const code = $('code'), marks = [], n = new Map(chars.map((k) => [k.typed, k])); code.textContent = ''; $('log').textContent = ''; $('out').textContent = ''; $('ps').textContent = ''; $('input').textContent = '';
  let count = 0; chars.lines.forEach((text, row) => { for (let i = 0; i < text.length; i++) { count++; const b = document.createElement('span'), k = n.get(count); b.textContent = text[i]; if (k && k.ink) b.style.color = INKS[k.ink]; marks.push([b, i === text.length - 1 && row < chars.lines.length - 1, text[i]]); } if (!text.length && marks.length) marks[marks.length - 1][1] = 2; });
  const cursor = $('cursor'), line = $('line'); const day = new Date(Date.now() - 5.4e6).toString().split(' ');
  title('-zsh'); say(`Last login: ${day[0]} ${day[1]} ${day[2]} ${day[4]} on ttys001`, 'log');
  $('ps').textContent = HOST; line.after(code); line.append(cursor); cursor.className = 'idle';
  if (!await wait(600, me)) return; cursor.className = '';
  for (const c of 'cat > new-year.js') { typed += c; showInput(); if (!await wait(c === ' ' ? 60 : 20 + Math.random() * 34, me)) return; }
  if (!await wait(180, me)) return;
  say(HOST + typed, 'log'); $('ps').textContent = ''; typed = ''; showInput(); title('cat'); code.append(cursor);
  for (let i = 0; i < marks.length;) {
    let last; do { last = marks[i++]; cursor.before(last[0]); if (!hurry && last[2] !== ' ' && i % 2) Sound.key(); if (last[1]) cursor.before('\n'.repeat(last[1])); } while (i < marks.length && last[2] === ' ' && !last[1]);
    if (!hurry && (last[1] || i % 2) && !await wait(last[1] ? 85 : 9 + Math.random() * 17, me)) return; if (me !== session) return;
  }
  if (!await wait(260, me)) return;
  code.after($('out'), line); $('ps').textContent = HOST; line.append(cursor); title('-zsh');
  for (const c of RUN) { typed += c; showInput(); if (!await wait(20 + Math.random() * 32, me)) return; }
  cursor.className = 'idle'; hurry = false; if (me === session) document.body.dataset.at = 'ready';
}
/** What happens on Return, for anyone who types something of their own. */
function enter() {
  const text = typed.trim(); if (/^node( \.?\/?new-year(\.js)?)$/.test(text)) return execute();
  say(HOST + typed); const [cmd, ...rest] = text.split(/\s+/);
  const files = ['new-year.js'], answer = { '': null, help: 'Try: ls, cat new-year.js, whoami, date, or node new-year.js', ls: files.join('  '), pwd: '/Users/bhavesh', whoami: 'bhavesh', date: new Date().toString().replace(/ \(.*/, ''), echo: rest.join(' ').replace(/['"]/g, ''), cat: rest[0] === 'new-year.js' ? film.code : `cat: ${rest[0] || ''}: No such file or directory`, node: rest[0] ? `Error: Cannot find module '/Users/bhavesh/${rest[0]}'` : 'Try: node new-year.js', sudo: 'Not tonight. It is New Year\u2019s Eve.' };
  if (cmd === 'clear') { $('out').textContent = ''; } else if (cmd in answer) { if (answer[cmd] !== null) say(answer[cmd]); } else say(`zsh: command not found: ${cmd}`);
  typed = ''; showInput();
}
function terminalKeys(e) {
  const at = document.body.dataset.at; if (began !== null || e.metaKey || e.altKey) return;
  if (at === 'typing') { if (e.key === 'Enter' && !e.repeat) { hurry = true; } return; }
  if (at !== 'ready' || (e.target.closest && e.target.closest('button'))) return;
  if (e.ctrlKey) { if (e.key === 'c') { say(HOST + typed + '^C'); typed = ''; showInput(); } else if (e.key === 'u') { typed = ''; showInput(); } return; }
  if (e.key === 'Enter') { if (!e.repeat) enter(); } else if (e.key === 'Backspace') { typed = typed.slice(0, -1); showInput(); } else if (e.key.length === 1 && typed.length < 200) { typed += e.key; showInput(); } else return;
  e.preventDefault(); const c = $('cursor'); c.className = ''; clearTimeout(typing); typing = setTimeout(() => { c.className = 'idle'; }, 500);
}
/** The window moves by its title bar, and its three buttons do what they do. */
function terminalWindow() {
  const t = $('term'); let x = 0, y = 0, grab = null; const put = () => { $('desk').style.translate = `${x}px ${y}px`; };
  $('top').addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; const b = t.getBoundingClientRect(); grab = [e.clientX - x, e.clientY - y, x - b.left, y - b.top, b.width]; $('top').setPointerCapture(e.pointerId); });
  $('top').addEventListener('pointermove', (e) => { if (!grab) return; x = clamp(e.clientX - grab[0], grab[2] + 90 - grab[4], grab[2] + innerWidth - 90); y = clamp(e.clientY - grab[1], grab[3], grab[3] + innerHeight - 40); put(); });
  for (const n of ['pointerup', 'pointercancel']) $('top').addEventListener(n, () => { grab = null; });
  $('zoom').addEventListener('click', () => { x = y = 0; put(); t.classList.toggle('big'); requestAnimationFrame(() => title('-zsh')); });
  const away = (again) => { t.classList.add('gone'); setTimeout(() => { x = y = 0; put(); t.classList.remove('gone'); if (again) reset(); }, 700); };
  $('close').addEventListener('click', () => away(true)); $('mini').addEventListener('click', () => away(false));
  $('in').addEventListener('click', () => { if (document.body.dataset.at === 'typing') hurry = true; });
}
/** What the score needs to know: the clock, the shells, and where each letter lands. */
const cue = () => ({ AT, RISE, shells: film.shells, letters: chars.map((k) => ({ t: k.falls + fallTime(k), x: lay.x + k.x * lay.k + driftOf(k) * fallTime(k) })) });
function execute() {
  if (began !== null) return;
  clearTimeout(typing); session++; measure();
  document.body.dataset.at = 'running'; began = performance.now(); next = AT.end + 3; if (!still.matches) Sound.play(cue(), () => (performance.now() - began) / 1000); if (still.matches) { draw(AT.end); document.body.dataset.at = 'done'; }
}
function reset() { Sound.stop(); began = null; extra.length = 0; pushed.fill(0); stirred = 1; document.body.dataset.at = 'typing'; gl.clearColor(0, 0, 0, 1); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT); measure(); typeCode(); document.activeElement?.blur(); }

const extra = []; let next = 0;
function send(x, y) {
  const names = Object.keys(COLOUR), kind = (Math.random() * 5) | 0, c = names[(Math.random() * names.length) | 0], size = 130 + Math.random() * 110 | 0, at = now + RISE + .1;
  extra.push({ kind, x, y, size, colour: COLOUR[c], at, row: 100 + ((Math.random() * 900) | 0), text: `fire('${Object.keys(KIND)[kind]}', ${x | 0}, ${y | 0}, ${size}, '${c}', ${at.toFixed(1)})` }); while (extra.length > 12) extra.shift(); Sound.send(extra.at(-1), RISE);
}
function live() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); typeCode(); if (held) return;
  $('run').addEventListener('click', execute); $('again').addEventListener('click', reset);
  for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => Sound.unlock(), { capture: true });
  $('sound').addEventListener('click', () => { const off = $('sound').getAttribute('aria-pressed') !== 'true'; $('sound').setAttribute('aria-pressed', off); Sound.mute(off); });
  addEventListener('keydown', terminalKeys); terminalWindow();
  const at = (e) => [(e.clientX - map.x) / map.k, (e.clientY - map.y) / map.k];
  addEventListener('pointermove', (e) => { const [x, y] = at(e); if (hand.on) { hand.vx += (x - hand.x) * 6; hand.vy += (y - hand.y) * 6; } hand.x = x; hand.y = y; hand.on = true; });
  document.documentElement.addEventListener('pointerleave', () => { hand.on = false; });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') hand.on = false; });
  canvas.addEventListener('click', (e) => { if (began === null || now < BOOM || still.matches) return; const [x, y] = at(e); send(x, Math.min(700, y)); });
  let was = 0, sized = 0; addEventListener('resize', () => { clearTimeout(sized); sized = setTimeout(() => { fit(); if (began === null) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else if (still.matches) draw(AT.end); }, 120); });
  const loop = (ms) => {
    requestAnimationFrame(loop); const dt = Math.min(.05, (ms - was) / 1000); was = ms; if (began === null || still.matches) return;
    slow = dt > .024 ? slow + 1 : Math.max(0, slow - .5); if (slow > 24 && budget > 1.1e6 && !document.hidden) { slow = 0; budget *= .62; fit(); }
    now = (performance.now() - began) / 1000; stir(dt);
    if (now > next) { send(Math.random() < .5 ? 60 + Math.random() * 220 : 830 + Math.random() * 220, 400 + Math.random() * 110); next = now + 2.6; }
    if (now > AT.write + 5) document.body.dataset.at = 'done'; draw(now);
  };
  requestAnimationFrame(loop);
}
window.hooks = { cue, execute, stir, hand, measure, get now() { return now; } };

if (gl) start().catch((e) => { console.error(e); $('sorry').hidden = false; });
else $('sorry').hidden = false;
