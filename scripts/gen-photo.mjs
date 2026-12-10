// C · the photo develops from halftone dots under a scan line, holds, then replays.
import fs from 'fs';
import { ROOT, BG, LINE, INK, DIM, ACCENT, HOT, f1, f2, rng, wrap, BASECSS, stars, makeLoop, makeTyper } from './lib.mjs';

export function photoScene() {
  const W = 1200, H = 500, FW = 360, FH = 440, FX = 90, FY = 30;
  const P = 26, END = P - 0.4;
  const loop = makeLoop(P), T = makeTyper(loop);
  const ht = JSON.parse(fs.readFileSync(ROOT + '/assets/photo/halftone.json', 'utf8'));
  const jpg = fs.readFileSync(ROOT + '/assets/photo/cutout.webp').toString('base64');
  const cw = FW / ht.cols, ch = FH / ht.rows;
  // halftone: quantise luminance into 6 dot sizes, split each size into 8 groups that flicker on at different moments
  const RAD = [0, 0.55, 1.0, 1.45, 1.9, 2.3, 2.7];
  const r = rng(77), groups = {};
  for (let j = 0; j < ht.rows; j++) for (let i = 0; i < ht.cols; i++) {
    const l = ht.lum[j * ht.cols + i] / 255; const q = Math.round(Math.pow(l, 0.9) * 6); if (q < 1) continue;
    (groups[q + '-' + Math.floor(r() * 8)] ||= []).push(`M${f1(i * cw + cw / 2)} ${f1(j * ch + ch / 2)}h0`);
  }
  let dots = '';
  for (const [k, v] of Object.entries(groups)) {
    const [q, sub] = k.split('-').map(Number), t0 = 0.7 + sub * 0.2;
    dots += `<path d="${v.join('')}" stroke-width="${f1(RAD[q] * 2)}" style="opacity:0;${loop.kf([[t0, 'opacity:0'], [t0 + 0.15, 'opacity:1'], [t0 + 0.28, 'opacity:.2'], [t0 + 0.45, 'opacity:1'], [END, 'opacity:1']], 'opacity:0')}"/>`;
  }
  const S0 = 3.2, SD = 4.2; // scan start and duration
  const grow = (a, b) => loop.anim('height', [[0, a], [S0, a], [S0 + SD, b]]);
  const dclipY = loop.anim('y', [[0, 0], [S0, 0], [S0 + SD, FH]]);
  const dclipH = loop.anim('height', [[0, FH], [S0, FH], [S0 + SD, 0]]);
  const bar = loop.anim('width', [[0, 0], [S0, 0], [S0 + SD, 150]]);
  const scan = loop.kf([[S0 - 0.05, 'opacity:0;transform:translateY(0)'], [S0, 'opacity:1;transform:translateY(0)'], [S0 + SD, 'opacity:1;transform:translateY(' + FH + 'px)'], [S0 + SD + 0.15, 'opacity:0;transform:translateY(' + FH + 'px)']], 'opacity:0;transform:translateY(0)');
  const show = (t, hold = END) => loop.kf([[t, 'opacity:0'], [t + 0.4, 'opacity:1'], [hold, 'opacity:1']], 'opacity:0');
  const showUp = (t) => loop.kf([[t, 'opacity:0;transform:translateY(10px)'], [t + 0.7, 'opacity:1;transform:none'], [END, 'opacity:1;transform:none']], 'opacity:0;transform:translateY(10px)');
  const br = (x, y, sx, sy) => `<path d="M${x} ${y + sy * 26}V${y}H${x + sx * 26}" fill="none" stroke="${ACCENT}" stroke-width="2"/>`;
  // music notes floating off the headphones, after the photo has developed
  const hx = 95, hy = 232; let notes = '';
  [[9.0, 0], [12.5, 1], [16.0, 0], [19.5, 1], [22.5, 0]].forEach(([t, k]) => {
    const col = k ? HOT : ACCENT;
    notes += `<g transform="translate(${hx + k * 14} ${hy})"><g style="opacity:0;${loop.kf([[t, 'opacity:0;transform:translate(0,0)'], [t + 0.3, 'opacity:1;transform:translate(3px,-10px)'], [t + 2.6, 'opacity:0;transform:translate(' + (k ? -14 : 18) + 'px,-80px)']], 'opacity:0;transform:translate(0,0)')}"><ellipse rx="4" ry="3" transform="rotate(-20)" fill="${col}"/><path d="M3.6 -1.2V-15q4.8 1 5.8 7.5" fill="none" stroke="${col}" stroke-width="1.6"/></g></g>`;
  });
  const lx = 540;
  const body = `${stars(70, W - 20, H - 20, 91, 10, 10)}
<g style="opacity:0;${loop.kf([[0, 'opacity:0'], [0.4, 'opacity:1'], [P - 1.3, 'opacity:1'], [END, 'opacity:0']])}">
<g transform="translate(${FX} ${FY})"><clipPath id="pc"><rect x="0" y="0" width="${FW}" height="0">${grow(0, FH)}</rect></clipPath><clipPath id="dc"><rect x="0" y="0" width="${FW}" height="${FH}">${dclipY}${dclipH}</rect></clipPath>
<g clip-path="url(#dc)" stroke="${ACCENT}" stroke-linecap="round" fill="none">${dots}</g>
<g clip-path="url(#pc)"><image href="data:image/webp;base64,${jpg}" width="${FW}" height="${FH}" preserveAspectRatio="xMidYMid slice"/></g>
<rect x="-8" y="-1" width="${FW + 16}" height="2.5" fill="${ACCENT}" style="opacity:0;${scan}"/>
<g style="animation:fin .5s ease-out .2s both">${br(-10, -10, 1, 1)}${br(FW + 10, -10, -1, 1)}${br(-10, FH + 10, 1, -1)}${br(FW + 10, FH + 10, -1, -1)}</g>
<text x="0" y="-18" font-size="13" fill="${DIM}">photo.jpg</text>${notes}</g>
<text x="${lx}" y="90" font-size="20" fill="${ACCENT}">hitarth@github:~$</text>
${T.typed({ x: lx + 20 * 0.6 * 18 + 8, y: 90, text: './develop photo.jpg', size: 20, t: 1.0, dur: 1.2 })}
<g font-size="16" fill="${DIM}">
<text x="${lx}" y="134" style="opacity:0;${show(2.4)}"><tspan fill="${ACCENT}">[ ok ]</tspan> load image</text>
<text x="${lx}" y="162" style="opacity:0;${show(2.9)}"><tspan fill="${ACCENT}">[ ok ]</tspan> halftone ${ht.cols}x${ht.rows}</text>
<g style="opacity:0;${loop.kf([[3.1, 'opacity:0'], [3.4, 'opacity:1'], [S0 + SD, 'opacity:1'], [S0 + SD + 0.2, 'opacity:0']], 'opacity:0')}"><text x="${lx}" y="190">[ .. ] develop</text><rect x="${lx + 150}" y="178" width="150" height="10" rx="2" fill="none" stroke="${LINE}"/><rect x="${lx + 150}" y="178" width="0" height="10" rx="2" fill="${ACCENT}">${bar}</rect></g>
<text x="${lx}" y="190" style="opacity:0;${show(S0 + SD + 0.2)}"><tspan fill="${ACCENT}">[ ok ]</tspan> develop · 100%</text></g>
<defs><linearGradient id="ng" gradientUnits="userSpaceOnUse" x1="${lx}" y1="0" x2="${lx + 420}" y2="0"><stop offset="0" stop-color="${ACCENT}"/><stop offset="1" stop-color="${HOT}"/></linearGradient></defs>
<g style="opacity:0;${showUp(7.6)}"><text x="${lx}" y="290" font-size="46" font-weight="700" fill="url(#ng)">Hitarth Nijhara</text>
<text x="${lx}" y="330" font-size="18" fill="${INK}">B.Tech CS &amp; AI · Plaksha University · class of 2030</text>
<text x="${lx}" y="360" font-size="18" fill="${INK}">from Chandigarh · dancing · music · cricket · gaming</text>
<text x="${lx}" y="402" font-size="16" fill="${ACCENT}">Python · C · TypeScript · React · Node · three.js · Ollama · Git</text>
<text x="${lx}" y="436" font-size="16" fill="${HOT}">↗ hitarthnijhara.vercel.app</text></g>
</g>`;
  const css = `${BASECSS}${T.css || ''}${loop.css}`;
  return wrap(W, H, css, body, 'Photo of Hitarth Nijhara developing from halftone dots, with his details beside it');
}
