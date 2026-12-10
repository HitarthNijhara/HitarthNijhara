// A · starry hero: braille portrait scans in over a starfield, typed prompt, dithered pixel name.
import fs from 'fs';
import { ROOT, CARD, INK, DIM, ACCENT, HOT, f1, f2, rng, wrap, BASECSS, stars, makeTyper } from './lib.mjs';

const FONT = {
  h: ['X....', 'X....', 'X.XX.', 'XX..X', 'X...X', 'X...X', 'X...X'],
  i: ['..X..', '.....', '.XX..', '..X..', '..X..', '..X..', '.XXX.'],
  t: ['.X...', '.X...', 'XXXX.', '.X...', '.X...', '.X..X', '..XX.'],
  a: ['.....', '.....', '.XXX.', '....X', '.XXXX', 'X...X', '.XXXX'],
  r: ['.....', '.....', 'X.XX.', 'XX..X', 'X....', 'X....', 'X....'],
  n: ['.....', '.....', 'X.XX.', 'XX..X', 'X...X', 'X...X', 'X...X'],
  j: ['...X.', '.....', '...X.', '...X.', '...X.', 'X..X.', '.XX..'],
};
function pixelText(str, x, y, ps, delay0, seed, fill) {
  const r = rng(seed); let out = '';
  [...str].forEach((ch, li) => {
    const g = FONT[ch]; if (!g) return;
    g.forEach((row, ry) => [...row].forEach((c, rx) => {
      if (c !== 'X') return;
      const col = li * 6 + rx;
      out += `<rect class="px" x="${x + col * ps}" y="${y + ry * ps}" width="${ps - 2}" height="${ps - 2}" rx="1.5" fill="${fill}" style="--o:${f2(0.55 + r() * 0.4)};animation-delay:${f2(delay0 + col * 0.03 + r() * 0.18)}s"/>`;
    }));
  });
  return out;
}

export function hero() {
  const W = 1200, H = 500;
  const art = fs.readFileSync(ROOT + '/assets/ascii/portrait.txt', 'utf8').split('\n').filter((l) => l.length);
  const BITS = [[0, 0, 0x01], [0, 1, 0x02], [0, 2, 0x04], [1, 0, 0x08], [1, 1, 0x10], [1, 2, 0x20], [0, 3, 0x40], [1, 3, 0x80]];
  const dots = [];
  art.forEach((line, r) => [...line].forEach((ch, c) => {
    const v = ch.codePointAt(0) - 0x2800; if (v <= 0 || v > 255) return;
    for (const [dx, dy, m] of BITS) if (v & m) dots.push({ x: c * 2 + dx, y: r * 4 + dy, row: r });
  }));
  const ROWS = art.length;
  const T = makeTyper();
  const minX = Math.min(...dots.map((d) => d.x)), maxX = Math.max(...dots.map((d) => d.x));
  const minY = Math.min(...dots.map((d) => d.y)), maxY = Math.max(...dots.map((d) => d.y));
  const pp = Math.min(350 / (maxX - minX), 470 / (maxY - minY));
  const pw = (maxX - minX) * pp, ph = (maxY - minY) * pp;
  const px0 = 1170 - pw, py0 = (H - ph) / 2;
  const r = rng(31); const bands = {}, acc = [[], [], [], [], [], []];
  dots.forEach((d) => {
    const x = f1(px0 + (d.x - minX) * pp), y = f1(py0 + (d.y - minY) * pp);
    if (r() < 0.045) { acc[Math.floor(r() * 6)].push(`M${x} ${y}h0`); return; }
    (bands[d.row + '-' + Math.floor(r() * 3)] ||= []).push(`M${x} ${y}h0`);
  });
  let por = '';
  for (const [k, v] of Object.entries(bands)) { const [row, sub] = k.split('-').map(Number); por += `<path class="rv" d="${v.join('')}" style="animation-delay:${f2(0.7 + (row / ROWS) * 3 + sub * 0.07)}s"/>`; }
  acc.forEach((v, i) => { por += `<path class="ac" d="${v.join('')}" style="animation-delay:${f2(4.2 + i * 0.45)}s"/>`; });
  const nx = 48;
  const shoot = (x, y, d) => `<g class="ss" style="animation-delay:${d}s" transform="translate(${x} ${y})"><path d="M0 0L64 -32" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/><circle r="2.2" fill="#fff"/></g>`;
  const body = `${stars(150, W - 20, H - 20, 7, 10, 10)}
<g stroke="${INK}" stroke-linecap="round" stroke-width="${f2(pp * 0.74)}" fill="none">${por}</g>
<rect x="${f1(px0 - 14)}" y="${f1(py0)}" width="${f1(pw + 28)}" height="2" fill="${ACCENT}" style="opacity:0;animation:scan 3.1s linear .7s both"/>
<text x="${nx}" y="64" font-size="20" fill="${ACCENT}" style="animation:fin .4s ease-out .5s both">hitarth@github:~$</text>
${T.typed({ x: nx + 20 * 0.6 * 18 + 8, y: 64, text: 'whoami', size: 20, t: 1.0, dur: 0.6 })}
${pixelText('hitarth', nx, 100, 13, 1.9, 11, ACCENT)}
${pixelText('nijhara', nx, 214, 13, 2.7, 12, HOT)}
${T.typed({ x: nx, y: 352, text: '> engineer · anime · guitar · stars', size: 20, fill: INK, t: 4.4, dur: 1.6 })}
${T.typed({ x: nx, y: 384, text: '> b.tech cs & ai · plaksha · chandigarh', size: 20, fill: INK, t: 6.1, dur: 1.7, cursor: true })}
<g style="animation:fup .8s ease-out 7.4s both" font-size="15" fill="${DIM}"><text x="${nx}" y="438"><tspan fill="${ACCENT}">[ ok ]</tspan> starfield · 150 stars</text><text x="${nx}" y="462"><tspan fill="${ACCENT}">[ ok ]</tspan> portrait · ${dots.length.toLocaleString('en-US')} braille dots</text></g>
${shoot(900, 40, 2.2)}${shoot(560, 26, 6.5)}`;
  const css = `${BASECSS}${T.css || ''}
.ss{opacity:0;animation:ss 7s linear infinite}
@keyframes ss{0%{opacity:0;transform:translate(0,0)}3%{opacity:1}13%{opacity:0;transform:translate(-300px,150px)}100%{opacity:0;transform:translate(-300px,150px)}}
.px{opacity:0;transform-box:fill-box;transform-origin:center;animation:pxin .35s ease-out both}
@keyframes pxin{0%{opacity:0;transform:scale(0)}60%{opacity:1;transform:scale(1.35)}100%{opacity:var(--o);transform:scale(1)}}
.rv{animation:rv .55s ease-out both}@keyframes rv{0%{opacity:0}25%{opacity:1}40%{opacity:.12}60%{opacity:1}100%{opacity:1}}
.ac{stroke:${HOT};opacity:0;animation:ac 2.6s ease-in-out infinite}@keyframes ac{0%,100%{opacity:.1}50%{opacity:1}}
@keyframes scan{0%{opacity:0;transform:translateY(0)}5%{opacity:1}95%{opacity:1}100%{opacity:0;transform:translateY(${f1(ph)}px)}}`;
  return wrap(W, H, css, body, 'Hitarth Nijhara: braille portrait over a starfield');
}
