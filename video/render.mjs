/*
 * Renders the film, frame by frame, in headless Chrome.
 *
 *   npm run film                            everything: page, frames, sound, mp4
 *   node video/render.mjs stills 1.5,8,33   single frames, to check a shot
 *   node video/render.mjs frames 4          only the frames, in 4 browsers
 *   node video/render.mjs sound             only the score
 *   node video/render.mjs path              how fast the camera moves
 *
 * Needs Google Chrome, Python 3 and ffmpeg. Set CHROME if Chrome is not in
 * the usual place on a Mac.
 */
import p from 'puppeteer-core'; import { createServer } from 'node:http'; import { readFile, writeFile, mkdir } from 'node:fs/promises'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, ''), tmp = root + '/.render', [mode = 'film', arg = ''] = process.argv.slice(2), FPS = 60, all = mode === 'film';
execFileSync('python3', [root + '/video/build.py'], { stdio: 'inherit' });
await mkdir(tmp + '/frames', { recursive: true }); await mkdir(tmp + '/stills', { recursive: true });
const srv = createServer(async (q, r) => { const u = new URL(q.url, 'http://x').pathname; if (q.method === 'POST') { const c = []; for await (const d of q) c.push(d); await writeFile(tmp + u, Buffer.concat(c)); r.end(); return; }
  try { const b = await readFile(root + u); r.writeHead(200, { 'content-type': u.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, '127.0.0.1'); await new Promise((r) => srv.once('listening', r));
const url = `http://127.0.0.1:${srv.address().port}/video/reel.html?hold`;
const open = async () => { const b = await p.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, protocolTimeout: 600000, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] }); const g = await b.newPage(); g.on('pageerror', (e) => console.log('ERR', e.message)); g.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log(m.text())); await g.setViewport({ width: 1080, height: 1350 }); await g.goto(url); await g.waitForFunction('window.reelReady', { timeout: 20000 }); return [b, g]; };
if (mode === 'stills') { const [b, g] = await open(); for (const t of arg.split(',')) await g.evaluate((f, t) => shoot(f, 60, 5, `/stills/${t}.jpg`), Math.round(t * FPS), t); await b.close(); }
if (mode === 'range') { const [b, g] = await open(), [a, z] = arg.split(',').map(Number); await g.evaluate(async (a, z) => { for (let i = a; i < z; i++) await shoot(i, 60, 6, `/frames/${String(i).padStart(4, '0')}.jpg`); }, a, z); await b.close(); }
if (mode === 'path') { const [b, g] = await open(); console.log(await g.evaluate(() => { let j = [0, 0], q = [0, 0], out = []; const at = (v) => { const i = shotOf(v); aim(v, i); return [i, map.x + 540 * map.k, map.y + 700 * map.k, map.k]; }; for (let f = 2; f < 2098; f++) { const [a, b, c] = [f - 1, f, f + 1].map((n) => at(n / 60)); if (a[0] !== c[0]) continue; const sp = Math.hypot(c[1] - b[1], c[2] - b[2]) * 60, ac = Math.hypot(c[1] - 2 * b[1] + a[1], c[2] - 2 * b[2] + a[2]) * 3600; if (sp > q[0]) q = [Math.round(sp), f / 60]; if (ac > j[0]) j = [Math.round(ac), f / 60]; if (f % 60 === 0) out.push(Math.round(sp)); } return JSON.stringify({ topSpeed: q, topAccel: j, speedEachSecond: out }); })); await b.close(); }
if (all || mode === 'sound') { const [b, g] = await open(); await g.evaluate(async () => { const a = await Sound.render(reelCue(), REEL.END), n = a.length, o = new Int16Array(n * 2), L = a.getChannelData(0), R = a.getChannelData(1); for (let i = 0; i < n; i++) { o[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; } await fetch('/sound.raw', { method: 'POST', body: o.buffer }); }); await b.close(); }
if (all || mode === 'frames') { const total = 35 * FPS, n = +arg || 4, t0 = Date.now(); let done = 0; await Promise.all(Array.from({ length: n }, async (_, w) => { const [b, g] = await open(); const a = Math.floor(total * w / n), z = Math.floor(total * (w + 1) / n); for (let f = a; f < z; f += 10) { await g.evaluate(async (f, e) => { for (let i = f; i < e; i++) await shoot(i, 60, 6, `/frames/${String(i).padStart(4, '0')}.jpg`); }, f, Math.min(z, f + 10)); done += Math.min(z, f + 10) - f; if (done % 100 < 10) console.log(done, '/', total, ((Date.now() - t0) / 1000).toFixed(0) + 's'); } await b.close(); })); }
srv.close();
if (all) {
  const colour = 'scale=in_color_matrix=bt601:in_range=pc:flags=accurate_rnd+full_chroma_int+full_chroma_inp+bicubic,format=gbrp,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', tmp + '/frames/%04d.jpg', '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', tmp + '/sound.raw', '-vf', colour, '-af', 'volume=-0.8dB,afade=t=out:st=34.2:d=0.8',
    '-c:v', 'libx264', '-profile:v', 'high', '-preset', 'fast', '-crf', '18', '-maxrate', '28M', '-bufsize', '56M', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-t', '35', '-movflags', '+faststart', root + '/video/new-year-linkedin-1080x1350.mp4'], { stdio: 'inherit' });
  console.log('wrote video/new-year-linkedin-1080x1350.mp4');
}
