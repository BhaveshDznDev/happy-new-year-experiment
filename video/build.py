# Makes the film's copy of the page: same scene, with a camera and an edit. The web page itself is not touched.
import re,os
here=os.path.dirname(os.path.abspath(__file__)); up=os.path.dirname(here)
f=open(up+'/film.js').read(); s=open(up+'/sound.js').read(); h=open(up+'/index.html').read()
def r(t,a,c):
    assert a in t,'MISSING '+a[:80]
    return t.replace(a,c,1)
f=r(f,"  eyeNow = eye;","  if (window.CAM) { eye[0] += CAM.eye[0]; eye[1] += CAM.eye[1]; eye[2] += CAM.eye[2]; }\n  eyeNow = eye;")
f=r(f,"gl.uniform2f(p.at('reach'), 960, 700)","gl.uniform2f(p.at('reach'), 1500, 1250)")
f=r(f,"  vec2 was=p; p=shove(p,r,r2); col=c;","  if(T<boom&&p.y<205.) return;\n  vec2 was=p; p=shove(p,r,r2); col=c;")
f=r(f,'float gust=T>9.?','float gust=T>9.&&T<26.?')
f=r(f,'(a + .22) * 9 : 0','(a + .22) * 3.5 : 0')
f=r(f,'vec2(17.,-9.)*gust','vec2(8.,-4.)*gust')
open(here+'/film-reel.js','w').write(f)
s=r(s,"at = (t) => zero + t,","at = (t) => zero + film.V(t), v = (t) => zero + t,")
i=s.index("    key(s, at(0)); tone("); j=s.index("    // Each letter is a note"); k=s.index("    // Sand: the pour"); m=s.index("    for (let i = 0; i < 3; i++) { const t = AT.count + i * AT.beat;")
s=s[:i]+"""    // The keyboard, alone. Then nothing for a second, then Enter.
    for (const [t, c] of film.keys) thock(s, v(t), c, 1);
    pad(s, v(0), 3.7, [38, 50, 57], .008, 160, 420);
    thock(s, v(film.enter), 'enter', 1.25); tone(s, v(film.enter + .03), 74, 2.2, { to: 29, glide: .6, gain: .5, wet: .5 });
"""+s[j:k]+"""    // The fall in slow motion, the pour, and the city going up.
    pad(s, v(6.2), 2.7, [38, 50, 57, 62], .02, 200, 420); hiss(s, v(6.5), 2.4, { f: 2400, to: 700, q: .5, gain: .07, attack: .9, wet: .35 });
    pad(s, v(9), .95, [47, 54, 59, 62, 66], .03, 400, 1100); pad(s, v(10), .95, [43, 55, 59, 62, 67], .032, 500, 1400); pad(s, v(11), 3.9, [45, 52, 57, 62, 64], .028, 500, 2200);
    hiss(s, v(8.3), 3.6, { f: 700, to: 4200, q: .5, gain: .1, attack: 2.2, wet: .35 });
    for (const t of [9, 10, 11]) tone(s, v(t), 82, 1, { to: 38, glide: .25, gain: .26, attack: .02, wet: .4 });
    for (let i = 0; i < 24; i++) { const c = [[59, 66, 71, 74], [55, 62, 67, 71], [57, 64, 69, 74]][i >> 3]; bell(s, v(9 + i * .125), c[i % 4] + 12 * (i % 8 > 3), .012 + .0011 * i, .7, Math.sin(i * 1.3) * .5); }
"""+s[m:]
s=r(s,"  /** The whole piece, on a clock","""  /**
   * One key of a mechanical keyboard. Down: the switch clicks, then the cap
   * hits the plate and the case rings, low and short. Up: a lighter, higher tick.
   */
  const ROW = 'qwertyuiopasdfghjklzxcvbnm';
  function thock(s, t, c, k) {
    const big = c === 'enter' ? 1 : c === ' ' ? .7 : 0, at = ROW.indexOf(String(c).toLowerCase()), pan = big ? (c === 'enter' ? .3 : 0) : at < 0 ? .25 : ((at % 10) / 9 - .5) * .7, d = rnd(), e = rnd(), hit = t + .007 + .004 * d, g = k * (.82 + .36 * e), low = (big ? 128 - 18 * big : 205 + 70 * d);
    const o = { wet: .07, pan, attack: .0008 };
    hiss(s, t, .007, { ...o, type: 'bandpass', f: 3900 + 1500 * d, q: 1.8, gain: .34 * g });
    hiss(s, hit, .012, { ...o, type: 'highpass', f: 2100, gain: .13 * g });
    hiss(s, hit, .034 + .03 * big, { ...o, type: 'bandpass', f: 780 + 420 * e - 260 * big, q: 1.5, gain: .62 * g });
    tone(s, hit, low, .062 + .07 * big, { ...o, to: low * .8, gain: (.24 + .2 * big) * g });
    tone(s, hit, low * 2.76, .03, { ...o, gain: .07 * g }); tone(s, hit, 1480 + 500 * e, .018, { ...o, gain: .035 * g });
    if (big) for (let i = 0; i < 3; i++) hiss(s, hit + .012 + i * .011, .008, { ...o, f: 2500 + 900 * rnd(), q: 3, gain: .13 * g });
    const up = t + (big ? .13 : .062) + .03 * rnd();
    hiss(s, up, .006, { ...o, f: 4800 + 1300 * e, q: 2, gain: .13 * g }); hiss(s, up + .004, .018, { ...o, f: 1500 + 500 * d, q: 1.6, gain: .15 * g });
  }

  /** The whole piece, on a clock""")
s=r(s,"    for (const x of shells) {","    for (const [t, c] of film.late) thock(s, v(t), c, .4);\n    for (const x of shells) {")
s=r(s,'x.at === boom ? 1.35','x.soft ? .3 : x.at === boom ? 1.35')
open(here+'/sound-reel.js','w').write(s)
h=r(h,'<script src="sound.js"></script>\n<script src="film.js"></script>','<script src="video/sound-reel.js"></script>\n<script src="video/film-reel.js"></script>\n<script src="video/reel.js"></script>')
h=r(h,'</head>','<style>#desk,#after,#sound,#film{visibility:hidden!important} #out2{position:fixed;inset:0;width:1080px;height:1350px}</style></head>') if '</head>' in h else h.replace('<script src="video/sound-reel.js">','<style>#desk,#after,#sound,#film{visibility:hidden!important} #out2{position:fixed;left:0;top:0;width:1080px;height:1350px}</style>\n<script src="video/sound-reel.js">',1)
open(up+'/video/reel.html','w').write(h.replace('<head>','<head><base href="/">',1) if '<head>' in h else '<!doctype html><base href="/">\n'+h.replace('<!doctype html>','',1).replace('<!DOCTYPE html>','',1))
