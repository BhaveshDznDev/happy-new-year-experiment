/*
 * The film. V is seconds of film, T is seconds of the scene (0 is Execute).
 * Every shot is a camera over the same live scene; frames are the average of
 * several moments, so everything that moves has real motion blur.
 */
const REEL = { W: 1080, H: 1350, SS: 1.5, END: 35 }, ENTER = 6;
window.CAM = { eye: [0, 0, 0] };

// ---------------------------------------------------------------- time
// Slow while the letters hang, quick while the city goes up, then real time.
const WARP = [[-1, -7], [0, -6], [6, 0], [6.55, .55], [7.75, 1.2], [8.35, 2.1], [9, 4.3], [10, 6.4], [11, 8.2], [12, 9.7], [40, 37.7]];
const slope = WARP.map((p, i) => { const a = WARP[Math.max(0, i - 1)], b = WARP[Math.min(WARP.length - 1, i + 1)]; const l = i && (p[1] - a[1]) / (p[0] - a[0]), q = i < WARP.length - 1 && (b[1] - p[1]) / (b[0] - p[0]); return !i ? q : i === WARP.length - 1 ? l : i >= WARP.length - 2 ? 1 : 2 * l * q / (l + q); });
function T_(v) { let i = 0; while (i < WARP.length - 2 && v > WARP[i + 1][0]) i++; const [a, b] = [WARP[i], WARP[i + 1]], h = b[0] - a[0], u = (v - a[0]) / h, u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * slope[i] + (-2 * u3 + 3 * u2) * b[1] + (u3 - u2) * h * slope[i + 1]; }
function V_(t) { if (t >= 9.7) return t + 2.3; let a = -1, b = 12; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (T_(m) < t) a = m; else b = m; } return a; }

// ---------------------------------------------------------------- easing
const out3 = (u) => 1 - (1 - clamp(u)) ** 3, out5 = (u) => 1 - (1 - clamp(u)) ** 5, inOut = (u) => { u = clamp(u); return u < .5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2; }, in3 = (u) => clamp(u) ** 3;
const lerp3 = (a, b, u) => a.map((v, i) => mix(v, b[i], u));

// ------------------------------------------------------------ the window
const TERM = { x: 46, y: 196, w: 988, h: 812, bar: 62, k: .86 }, BTN = { x: 540, y: 1092, w: 236, h: 84 };
const rowY = (n) => TERM.y + TERM.bar + 14 + (n * CODE_LINE + base0) * TERM.k, colX = (i) => TERM.x + 18 + i * wide * TERM.k;
measure = function () { lay.k = TERM.k; lay.x = TERM.x + 18 - CODE_X * TERM.k; lay.y = rowY(2) - chars.top * TERM.k; lay.box = [TERM.x + TERM.w / 2, TERM.y + TERM.h / 2, TERM.w / 2, TERM.h / 2]; };
fit = function () {
  map.dpr = REEL.SS; map.k = 1; canvas.width = page.width = REEL.W * REEL.SS; canvas.height = page.height = REEL.H * REEL.SS;
  if (screen && screen.fbo) return; screen = target(canvas.width, canvas.height, true); blur = [2, 4, 8, 16, 32].map((d) => target(Math.ceil(canvas.width / d), Math.ceil(canvas.height / d))); measure();
};

// Which line is typed when: [line, letters already there, from, to]
const TYPE = [[1, 9, .16, 1.72], [6, 22, 2.12, 2.9], [12, 19, 3.08, 3.86]], NODE = 'node new-year.js', NODE_AT = [4.06, 4.96];
const lineOf = (w) => chars.lines.findIndex((l) => l.includes(w));
let typedLines;
const paceOf = (text, a, b, salt) => { const w = [...text].map((c, i) => (.62 + .85 * hash(i, salt, 4)) * (c === ' ' ? 1.25 : /[('),]/.test(c) ? 1.3 : 1)), all = w.reduce((x, y) => x + y); let t = a; return w.map((x) => { const at = t; t += x / all * (b - a); return at; }); };
function typing_() { if (typedLines) return typedLines; const at = [lineOf('// every'), lineOf('Brooklyn'), lineOf('sky.write')]; return typedLines = TYPE.map(([, had, a, b], i) => { const text = chars.lines[at[i]]; return { row: at[i], text, had, times: paceOf(text.slice(had), a, b, i), from: [0, 2, 3][i] }; }); }
const nodeTimes = paceOf(NODE, ...NODE_AT, 9);
const caretAt = (l, v) => { let n = l.had; for (const t of l.times) if (v >= t) n++; return n; };
/** The caret as the camera feels it: no steps. */
const caretSoft = (l, v) => l.had + (l.text.length - l.had) * clamp((v - l.times[0]) / (l.times.at(-1) - l.times[0]));

const mix3 = (a, b, u) => '#' + [1, 3, 5].map((i) => Math.round(mix(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), u)).toString(16).padStart(2, '0')).join('');
const over = document.createElement('canvas'), og = over.getContext('2d');
const END_LINE = '// every grain here was code', END_AT = 32, endTimes = [...END_LINE].map((_, i) => END_AT + .1 + i * .06 + .02 * hash(i, 8));

const CURSOR = new Path2D('M0 0 L0 17.2 L3.9 13.5 L6.5 19.6 L9.3 18.4 L6.8 12.5 L12.2 12.5 Z');
function arrow(x, y, size, a = 1) { og.save(); og.globalAlpha = a; og.translate(x, y); og.scale(size, size); og.shadowColor = '#000a'; og.shadowBlur = 8 * map.k * map.dpr; og.shadowOffsetY = 3 * map.k; og.fillStyle = '#0b0b0c'; og.strokeStyle = '#fff'; og.lineWidth = 1.5; og.lineJoin = 'round'; og.stroke(CURSOR); og.shadowColor = 'transparent'; og.fill(CURSOR); og.restore(); }
/** Where the hand is. It comes in on a curve, presses, and later combs the bridge. */
function handAt(v) { const u = (v - SWEEP[0]) / (SWEEP[1] - SWEEP[0]); return { x: mix(980, 235, inOut2(u)) + 30 * Math.sin(u * 6.3), y: 745 - 105 * Math.cos(u * 6.1 + .9), a: smooth(u / .1) * (1 - smooth((u - .9) / .1)) }; }
const inOut2 = (u) => { u = clamp(u); return .45 * u + .55 * (u * u * (3 - 2 * u)); };
const SWEEP = [21.1, 23.5];

function drawOver(v) {
  over.width = canvas.width; over.height = canvas.height; const K = map.k * map.dpr; og.setTransform(K, 0, 0, K, map.x * map.dpr, map.y * map.dpr);
  if (v < ENTER + .16) {
    const go = v < ENTER ? 1 : 1 - smooth((v - ENTER) / .13), T = TERM; og.globalAlpha = go;
    og.fillStyle = '#000'; if (v < ENTER) og.fillRect(-4000, -4000, 9000, 9000);
    { const g = og.createRadialGradient(540, 620, 200, 540, 620, 900); g.addColorStop(0, '#2a1f1433'); g.addColorStop(1, '#0000'); og.fillStyle = g; if (v < ENTER) og.fillRect(-900, -900, 3000, 3300); }
    og.beginPath(); og.roundRect(T.x, T.y, T.w, T.h, 24); og.save(); og.clip(); if (v < ENTER) { og.fillStyle = '#161618'; og.fillRect(T.x, T.y, T.w, T.h); }
    const g = og.createLinearGradient(0, T.y, 0, T.y + T.bar); g.addColorStop(0, '#3a3a3d'); g.addColorStop(1, '#2c2c2f'); og.fillStyle = g; og.fillRect(T.x, T.y, T.w, T.bar); og.fillStyle = '#000'; og.fillRect(T.x, T.y + T.bar, T.w, 1); og.restore();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { og.fillStyle = c; og.beginPath(); og.arc(T.x + 32 + i * 34, T.y + T.bar / 2, 10.5, 0, 7); og.fill(); });
    og.fillStyle = '#d9d6d0'; og.textAlign = 'center'; og.font = '600 23px "DM Sans"'; og.fillText('bhavesh — new-year.js — zsh', T.x + T.w / 2, T.y + T.bar / 2 + 8); og.textAlign = 'left';
    og.lineWidth = 1.5; og.strokeStyle = '#ffffff30'; og.beginPath(); og.roundRect(T.x + .75, T.y + .75, T.w - 1.5, T.h - 1.5, 23.5); og.stroke();
    if (v < ENTER) {
      og.font = `${CODE_SIZE * T.k}px ${MONO}`; const L = typing_(), live = L.filter((l) => v >= l.from).at(-1), done = v >= 4;
      const put = (text, row, col = 0, ink = '#f2efe9') => { og.fillStyle = ink; og.fillText(text, colX(col), rowY(row)); };
      put('Last login: Thu Dec 31 23:59:26 on ttys001', 0, 0, '#a9a59d'); put('bhavesh@new-york ~ % ', 1); put('cat > new-year.js', 1, 21);
      const n = done ? 1e9 : caretAt(live, v);
      for (const k of chars) { if (!done && (k.row > live.row || (k.row === live.row && k.at >= n))) continue; og.fillStyle = k.ink === 3 ? mix3('#8d8171', '#e6d9c2', 1 - smooth((v - 1.95) / .1)) : INKS[k.ink]; og.fillText(k.c, colX(k.at), rowY(k.row + 2)); }
      let cr = done ? chars.lines.length + 2 : live.row + 2, cc = done ? 21 + nodeTimes.filter((t) => v >= t).length : n; if (done) { put('bhavesh@new-york ~ % ', cr); put(NODE.slice(0, cc - 21), cr, 21); }
      const blink = v < 5.12 || (v - 5.12) % .5 > .25 ? 1 : 0; if (blink) { og.fillStyle = '#d6d2ca'; og.fillRect(colX(cc) + 1, rowY(cr) - 29 * T.k, wide * T.k, 38 * T.k); }
    }
    // Execute, pressed by the Enter key.
    const down = smooth((v - ENTER + .05) / .05) * (1 - smooth((v - ENTER - .06) / .12)), show = out3((v - 4.35) / .7), size = (.92 + .08 * show) * (1 - .06 * down);
    if (show > 0) { og.save(); og.globalAlpha = go * show; og.translate(BTN.x, BTN.y + 14 * (1 - show) + 5 * down); og.scale(size, size); og.shadowColor = `rgba(255,214,150,${.16 + .4 * down})`; og.shadowBlur = (26 + 50 * down) * K; og.fillStyle = '#f4efe6'; og.beginPath(); og.roundRect(-BTN.w / 2, -BTN.h / 2, BTN.w, BTN.h, 42); og.fill(); og.shadowColor = 'transparent'; og.fillStyle = '#16151a'; og.textAlign = 'center'; og.font = '600 32px "DM Sans"'; og.fillText('Execute', -24, 11); og.textAlign = 'left'; og.strokeStyle = '#5d574f'; og.lineWidth = 3.2; og.lineCap = og.lineJoin = 'round'; og.beginPath(); og.moveTo(83, -11); og.lineTo(83, 3); og.lineTo(55, 3); og.moveTo(64, -6); og.lineTo(55, 3); og.lineTo(64, 12); og.stroke(); og.restore(); }
  }
  og.globalAlpha = 1;
  if (v >= SWEEP[0] && v < SWEEP[1]) { const h = handAt(v); arrow(h.x, h.y, 4 / map.k, h.a); }
  if (v > END_AT - .3) { // the answer to the first line
    og.setTransform(map.dpr, 0, 0, map.dpr, 0, 0); { const g = og.createLinearGradient(0, 1130, 0, 1350); g.addColorStop(0, '#0000'); g.addColorStop(.5, '#000c'); g.addColorStop(1, '#000e'); og.globalAlpha = smooth((v - END_AT + .3) / .8); og.fillStyle = g; og.fillRect(0, 1130, 1080, 220); } og.font = `31px ${MONO}`; const w = og.measureText('0').width, n = endTimes.filter((t) => v >= t).length, x = 540 - END_LINE.length * w / 2, y = 1262; og.globalAlpha = smooth((v - END_AT) / .2);
    og.fillStyle = '#e6d9c2'; og.fillText(END_LINE.slice(0, n), x, y); if (n < END_LINE.length || (v * 1.9) % 1 < .6) { og.fillStyle = '#e8dcc6'; og.fillRect(x + n * w + 1, y - 25, w, 32); } og.globalAlpha = 1;
  }
}

// ----------------------------------------------------------- the camera
const typeKeys = (i, a, b, k, wideFrom) => { const l = typing_()[i], w = (l.text.length + 1) * wide * TERM.k, x = colX(0) + w / 2 + 8, y = rowY(l.row + 2) + 30; return wideFrom ? [[a, colX(5), y - 6, wideFrom], [a + .35, colX(6.5), y - 6, wideFrom * .93], [a + 1.45, x, y, k], [b, x, y, k * 1.02]] : [[a, x, y, k], [b, x, y, k * 1.025]]; };
/*
 * Two short looks at the code, and then one take: from the last line typed to
 * the last spark, the camera never cuts. Each key is
 * [second, x, y, zoom, lean, eye x, eye y, eye z].
 */
const TAKES = [
  [0, () => typeKeys(0, 0, 2, 1.34, 2.15)],
  [2, () => typeKeys(1, 2, 3, 1.36)],
  [3, () => [...typeKeys(2, 3, 3.9, 1.4),
    [4.95, 540, 664, .95], [6, 540, 664, .97],
    // down with the letters
    [6.8, 520, 650, 1.14], [7.6, 480, 680, 1.4], [8.35, 505, 850, 1.36, .006],
    // round the tower as it rises, and out over the river
    [9.1, 520, 880, 1.32, .008, 12, 0, 20], [10.1, 500, 780, 1.46, 0, 6, 0, 26], [11, 590, 740, 1.24, -.004, -8, 1, 12], [12, 540, 672, 1.01],
    // three, two, one
    [13, 540, 640, 1.08], [14, 540, 590, 1.19], [15, 540, 540, 1.32],
    // midnight lets go
    [15.95, 540, 652, 1.0, 0, -5, 1, 0],
    // down to one line of code, and up with its rocket
    [17.15, 410, 1000, 1.55, 0, -3, 0, 4], [17.6, 392, 975, 1.58, 0, -3, 0, 5], [18.2, 385, 730, 1.45, 0, -3, 0, 6], [18.9, 390, 480, 1.27], [19.7, 430, 420, 1.27],
    [20.5, 640, 470, 1.24, 0, 4, 0, 6],
    // the pointer
    [21.4, 580, 690, 1.34, 0, 5, 0, 10], [22.4, 500, 745, 1.48, 0, 0, 0, 12], [23.4, 490, 735, 1.42, 0, -5, 0, 8],
    // everything at once, and then the words
    [24.6, 540, 652, 1.05, 0, -2, 0, 0], [25.6, 540, 640, 1.0], [27, 540, 640, 1.0], [29.5, 540, 628, 1.03], [32.5, 540, 612, 1.085], [35, 540, 610, 1.1]]],
];
const SHOTS = TAKES.map(([a]) => [a]);
const shotOf = (v) => { let i = SHOTS.length - 1; while (i && v < SHOTS[i][0] - 1e-6) i--; return i; };
const paths = [];
/** A curve through the keys that never overshoots (monotone in each number). */
function pathOf(i) {
  if (paths[i]) return paths[i]; const K = TAKES[i][1]().map((k) => Array.from({ length: 8 }, (_, j) => (j === 3 ? Math.log(k[3]) : k[j] || 0))), n = K.length, M = [];
  for (let j = 1; j < 8; j++) { const d = [], m = []; for (let q = 0; q < n - 1; q++) d.push((K[q + 1][j] - K[q][j]) / (K[q + 1][0] - K[q][0])); for (let q = 0; q < n; q++) { if (!q || q === n - 1) { m.push(0); continue; } const h0 = K[q][0] - K[q - 1][0], h1 = K[q + 1][0] - K[q][0]; m.push(d[q - 1] * d[q] <= 0 ? 0 : 3 * (h0 + h1) / ((2 * h1 + h0) / d[q - 1] + (h1 + 2 * h0) / d[q])); } M[j] = m; }
  return paths[i] = (v) => { v = clamp(v, K[0][0], K[n - 1][0]); let q = 0; while (q < n - 2 && v > K[q + 1][0]) q++; const h = K[q + 1][0] - K[q][0], u = (v - K[q][0]) / h, u2 = u * u, u3 = u2 * u; return K[0].map((_, j) => j ? (2 * u3 - 3 * u2 + 1) * K[q][j] + (u3 - 2 * u2 + u) * h * M[j][q] + (3 * u2 - 2 * u3) * K[q + 1][j] + (u3 - u2) * h * M[j][q + 1] : v); };
}
/** The path as a heavy camera would take it: averaged over a third of a second either side. */
const HEAVY = Array.from({ length: 25 }, (_, i) => { const o = (i - 12) / 12; return [o * .36, Math.exp(-o * o * 3.2)]; }), HEFT = HEAVY.reduce((a, [, w]) => a + w, 0);
function glide(v, i) { const p = pathOf(i), out = new Array(8).fill(0); for (const [o, w] of HEAVY) p(v + o).forEach((x, j) => { out[j] += x * w / HEFT; }); return out; }
let roll = 0;
function aim(v, i) {
  const [, x, y, z, lean, ex, ey, ez] = glide(v, i); roll = lean; CAM.eye = [ex, ey, ez];
  const k = Math.exp(z) * (1 + Math.abs(Math.sin(roll)) * 1.27); map.k = k; map.x = REEL.W / 2 - x * k; map.y = REEL.H / 2 - y * k; S = k * map.dpr;
}

// ------------------------------------------------- putting frames together
const out_ = document.createElement('canvas'); out_.id = 'out2'; out_.width = REEL.W; out_.height = REEL.H; let C;
function lab() {
  document.body.append(out_); const g = out_.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false }); g.getExtension('EXT_color_buffer_float'); g.getExtension('EXT_float_blend');
  const prog = (fs) => { const p = g.createProgram(); for (const [k, t] of [[g.VERTEX_SHADER, '#version 300 es\nout vec2 uv; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); uv=p*.5+.5; gl_Position=vec4(p,0.,1.); }'], [g.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; in vec2 uv; out vec4 o;' + fs]]) { const s = g.createShader(k); g.shaderSource(s, t); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); g.attachShader(p, s); } g.linkProgram(p); return p; };
  const add = prog(`uniform sampler2D a,b; uniform float w,roll; void main(){ vec2 p=(uv-.5)*vec2(1080.,1350.); float c=cos(roll),s=sin(roll); p=mat2(c,-s,s,c)*p; vec2 q=p/vec2(1080.,1350.)+.5; vec3 x=vec3(0.); for(int i=0;i<4;i++){ vec2 d=(vec2(i&1,i>>1)-.5)*vec2(.5/1080.,.5/1350.); vec3 f=texture(a,q+d).rgb; vec4 g=texture(b,q+d); f=f*(1.-g.a)+g.rgb; x+=f*f; } o=vec4(x*.25*w,1.); }`);
  const show = prog(`uniform sampler2D a; uniform float n; float h(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); } void main(){ vec3 c=sqrt(texture(a,uv).rgb); vec2 e=(uv-.5)*vec2(.86,1.); c*=1.-.34*smoothstep(.36,.74,length(e)); c+=(h(gl_FragCoord.xy+n*17.)-.5)*.012; o=vec4(c,1.); }`);
  const tex = () => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t; };
  const sum = tex(); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, REEL.W, REEL.H, 0, g.RGBA, g.HALF_FLOAT, null); const fbo = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fbo); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, sum, 0); g.viewport(0, 0, REEL.W, REEL.H); C = { g, add, show, sum, fbo, a: tex(), b: tex() };
}
let lastFrame = -9;
/** One frame of film, from n moments spread over half its length. */
window.frame = (f, fps = 30, n = 8) => {
  if (!C) lab(); const { g } = C, v0 = f / fps, i = shotOf(v0), end = i < SHOTS.length - 1 ? SHOTS[i + 1][0] - 1e-4 : 1e9;
  if (f !== lastFrame + 1) { pushed.fill(0); hand.on = false; hand.vx = hand.vy = 0; stirred = 1; for (let v = SWEEP[0]; v < v0 && v0 < SWEEP[1] + 5; v += 1 / 240) comb(v, 1 / 240); } lastFrame = f;
  g.bindFramebuffer(g.FRAMEBUFFER, C.fbo); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
  for (let k = 0; k < n; k++) {
    const v = Math.min(end, v0 + k / n * .75 / fps); aim(v, i); if (v >= SWEEP[0] && v < SWEEP[1] + 5) comb(v, 1 / fps / n); else if (k === 0 && stirred) stir(.001);
    if (v >= ENTER) draw(T_(v)); drawOver(v);
    g.useProgram(C.add); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, C.a); if (v >= ENTER) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, canvas); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, C.b); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, over);
    g.uniform1i(g.getUniformLocation(C.add, 'a'), 0); g.uniform1i(g.getUniformLocation(C.add, 'b'), 1); g.uniform1f(g.getUniformLocation(C.add, 'w'), 1 / n); g.uniform1f(g.getUniformLocation(C.add, 'roll'), roll); g.drawArrays(g.TRIANGLES, 0, 3);
  }
  g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, null); g.useProgram(C.show); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, C.sum); g.uniform1f(g.getUniformLocation(C.show, 'n'), f % 97); g.drawArrays(g.TRIANGLES, 0, 3);
};
function comb(v, dt) { const h = handAt(v), q = handAt(v - .01); hand.on = v < SWEEP[1]; hand.x = h.x; hand.y = h.y; hand.vx = hand.on ? (h.x - q.x) * 10 : 0; hand.vy = hand.on ? (h.y - q.y) * 10 : 0; const k = map.k; map.k = .42; stir(dt); map.k = k; }
window.shoot = async (f, fps, n, url) => { frame(f, fps, n); const b = await new Promise((r) => out_.toBlob(r, 'image/jpeg', 1)); await fetch(url, { method: 'POST', body: b }); };
/** What the score needs: the same edit, as times. */
window.reelCue = () => ({ ...hooks.cue(), V: V_, enter: ENTER, keys: [...typing_().flatMap((l) => l.times.map((t, i) => [t, l.text[l.had + i]])), ...nodeTimes.map((t, i) => [t, NODE[i]])], late: endTimes.map((t, i) => [t, END_LINE[i]]) });
/** A few more, far off and soft, while the greeting stands. */
function encore() {
  [['peony', 150, 92, 128, 'ice', 28.7], ['double', 925, 90, 134, 'coral', 29.45], ['peony', 535, 66, 122, 'gold', 30.2], ['peony', 92, 510, 150, 'mint', 30.7], ['palm', 1005, 500, 175, 'rose', 31.2]].forEach(([kind, x, y, size, c, at], i) => film.shells.push({ kind: KIND[kind], x, y, size, colour: COLOUR[c], at, soft: true, row: 17 + i, text: `fire('${kind}', ${x}, ${y}, ${size}, '${c}', ${at})` }));
}
const ready_ = setInterval(() => { if (film.shells.length && window.ready) { clearInterval(ready_); encore(); window.reelReady = true; } }, 5);

