// Shared helpers for the profile asset generators (no dependencies).
import fs from 'fs';

export const ROOT = new URL('..', import.meta.url).pathname.replace(/\/$/, '');
export const THEME = process.env.THEME === 'light' ? 'light' : 'dark';
const PAL = JSON.parse(fs.readFileSync(new URL('./palette.json', import.meta.url)))[THEME];
// BG/CARD are only used to mask strings behind small labels; the images themselves are transparent.
export const BG = PAL.page, CARD = PAL.page, CHROME = PAL.page, LINE = PAL.line, INK = PAL.text,
  DIM = PAL.dim, ACCENT = PAL.blue, HOT = PAL.pink, PURPLE = PAL.purple, RED = PAL.pink;
export const MONO = `'JetBrains Mono',ui-monospace,SFMono-Regular,Menlo,Consolas,monospace`;

export const f1 = (n) => +n.toFixed(1);
export const f2 = (n) => +n.toFixed(2);
export const f3 = (n) => +n.toFixed(3);
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function rng(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export const wrap = (w, h, css, body, title = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="${MONO}" xml:space="preserve" role="img"${title ? ` aria-label="${esc(title)}"` : ''}><style>${css}</style>${body}</svg>`;

export const BASECSS = `@keyframes tw{0%,100%{opacity:var(--a,.6)}50%{opacity:calc(var(--a,.6)*.22)}}
.st{animation:tw var(--d,3s) ease-in-out infinite}
.ss{opacity:var(--a,.5)}
@keyframes blink{0%{opacity:1}50%{opacity:0}}
@keyframes fin{from{opacity:0}to{opacity:1}}
@keyframes fup{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`;

export function stars(n, w, h, seed, x0 = 0, y0 = 0, alpha = [0.2, 0.5], twinkleEvery = 6) {
  const r = rng(seed); let s = '';
  const set = ['.', '.', '.', '.', '·', '·', '+', '*'];
  for (let i = 0; i < n; i++) {
    const ch = set[Math.floor(r() * set.length)];
    const col = r() < 0.07 ? HOT : r() < 0.15 ? PURPLE : r() < 0.25 ? ACCENT : INK;
    s += `<text class="${i % twinkleEvery === 0 ? 'st' : 'ss'}" x="${f1(x0 + r() * w)}" y="${f1(y0 + r() * h)}" font-size="${f1(10 + r() * 6)}" fill="${col}" style="--a:${f2(alpha[0] + r() * alpha[1])};--d:${f1(2 + r() * 3)}s;animation-delay:-${f1(r() * 4)}s">${ch}</text>`;
  }
  return `<g style="animation:fin 1s ease-out both">${s}</g>`;
}

/**
 * Looping timeline. Every looping element shares one cycle of P seconds, so the whole scene restarts together.
 * kf(steps): CSS keyframes. steps = [[seconds, 'css declarations', optionalTimingFunction], ...]
 * anim(attr, steps, {discrete}): SMIL attribute animation (used for geometry, which CSS handles unevenly across browsers).
 */
export function makeLoop(P) {
  let css = ''; let n = 0; const seen = new Map();
  const kf = (steps, before) => {
    const arr = steps.map((s) => s.slice()).sort((a, b) => a[0] - b[0]);
    if (arr[0][0] > 0) { const b0 = before ?? arr[0][1]; if (arr[0][0] > 0.004) arr.unshift([0, b0], [arr[0][0] - 0.002, b0]); else arr.unshift([0, b0]); }
    if (arr[arr.length - 1][0] < P) arr.push([P, arr[arr.length - 1][1]]);
    let last = -1;
    const body = arr.map(([t, p, e]) => { let pc = f3((t / P) * 100); if (pc <= last) pc = f3(last + 0.002); last = pc; return `${pc}%{${p}${e ? `;animation-timing-function:${e}` : ''}}`; }).join('');
    let id = seen.get(body);
    if (!id) { id = 'k' + n++; seen.set(body, id); css += `@keyframes ${id}{${body}}`; }
    return `animation:${id} ${P}s linear infinite`;
  };
  const anim = (attr, steps, { discrete = false } = {}) => {
    const arr = steps.slice().sort((a, b) => a[0] - b[0]);
    if (arr[0][0] > 0) arr.unshift([0, arr[0][1]]);
    if (!discrete && arr[arr.length - 1][0] < P) arr.push([P, arr[arr.length - 1][1]]);
    const kt = arr.map(([t]) => f3(Math.min(1, t / P))); const vv = arr.map(([, v]) => v);
    for (let i = 1; i < kt.length; i++) if (kt[i] < kt[i - 1]) kt[i] = kt[i - 1];
    if (!discrete) kt[kt.length - 1] = 1;
    return `<animate attributeName="${attr}" values="${vv.join(';')}" keyTimes="${kt.join(';')}" dur="${P}s" repeatCount="indefinite"${discrete ? ' calcMode="discrete"' : ''}/>`;
  };
  return { kf, anim, get css() { return css; }, P };
}

/** Typewriter text. With a loop: re-types every cycle. Without: types once at second t. */
export function makeTyper(loop = null) {
  let n = 0;
  return {
    typed({ x, y, text, size = 20, fill = INK, t = 0, dur = 1, weight = 400, cursor = false }) {
      const id = 'ty' + n++; const nch = [...text].length; const w = nch * size * 0.6;
      const widths = Array.from({ length: nch + 1 }, (_, k) => f1((w * k) / nch));
      let anim;
      if (loop) {
        const steps = [[0, 0]];
        for (let k = 1; k <= nch; k++) steps.push([t + (dur * (k - 1)) / nch, widths[k]]);
        anim = loop.anim('width', steps, { discrete: true });
      } else anim = `<animate attributeName="width" values="${widths.join(';')}" calcMode="discrete" dur="${dur}s" begin="${t}s" fill="freeze"/>`;
      let out = `<clipPath id="${id}"><rect x="${x}" y="${f1(y - size)}" width="0" height="${f1(size * 1.5)}">${anim}</rect></clipPath><text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-weight="${weight}" textLength="${f1(w)}" lengthAdjust="spacing" clip-path="url(#${id})">${esc(text)}</text>`;
      if (cursor) out += `<rect x="${f1(x + w + 3)}" y="${f1(y - size + 3)}" width="${f1(size * 0.55)}" height="${f1(size * 0.95)}" fill="${ACCENT}" style="opacity:0;animation:blink 1s steps(1) infinite;animation-delay:${f2(t + dur)}s"/>`;
      return out;
    },
  };
}
