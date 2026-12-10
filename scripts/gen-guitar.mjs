// B · a right-handed electric guitar that plays the last year of contributions. Loops forever.
// strings = weekdays (sun on top), fret = commit count (capped at 12), the tab below is the sheet music.
import { BG, CARD, LINE, INK, DIM, ACCENT, HOT, f1, f2, f3, esc, rng, wrap, BASECSS, stars, makeLoop, makeTyper } from './lib.mjs';

const W = 1200, H = 610;
const NUT = 170, BR = 1010, L = BR - NUT, CY = 204;
const fretX = (n) => NUT + L * (1 - Math.pow(2, -n / 12));
const NH = 25, BH = 31, half = (x) => NH + (BH - NH) * ((x - NUT) / L);
const sy = (i, x) => CY - half(x) + (2 * half(x) * i) / 6;
const SW = [2.4, 2.0, 1.7, 1.4, 1.1, 0.9, 0.8]; // seen from the front, low (thick) strings on top
const MIR = (inner) => `<g transform="translate(1200 0) scale(-1 1)">${inner}</g>`; // right-handed: headstock right, body left
const NAMES = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const MN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

export function guitar({ strings = true } = {}) {
  let nums = '';
  const NECK_END = 775, eTop = (x) => CY - half(x) - 8, eBot = (x) => CY + half(x) + 8;
  // Stratocaster: offset double cutaway, two horns, deep belly (drawn headstock-left, mirrored for right-handed play)
  const body = `M775 168C764 156 740 140 730 120C725 108 737 100 750 106C780 120 800 100 850 98C900 96 925 126 962 128C1000 130 1020 92 1075 84C1130 78 1182 112 1184 182C1186 250 1172 304 1120 326C1070 340 1015 324 975 294C950 276 925 282 905 298C880 316 850 324 820 320C792 316 766 308 752 300C742 292 740 280 752 274C764 266 772 254 775 241Z`;
  const guard = `M808 152C842 138 940 134 988 148C1003 153 1004 172 1004 192L1004 236C1030 262 1090 262 1132 272C1142 292 1122 308 1090 310C1040 314 992 298 962 282C902 288 842 272 808 256C796 232 796 176 808 152Z`;
  // headstock: Strat "hockey stick" with all tuners on the top edge
  const head = `M${NUT} ${CY - 33}L120 ${CY - 38}C90 ${CY - 44} 62 ${CY - 46} 44 ${CY - 36}C34 ${CY - 28} 36 ${CY - 14} 52 ${CY - 8}C80 ${CY + 2} 120 ${CY + 28} ${NUT} ${CY + 33}Z`;
  let s = `<defs><pattern id="dp" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="1" fill="${INK}"/></pattern></defs>
<clipPath id="gc"><rect x="30" y="60" width="0" height="300"><animate attributeName="width" from="0" to="1160" dur="1.6s" begin="0.3s" fill="freeze"/></rect></clipPath><g clip-path="url(#gc)">`;
  for (const p of [body, head]) s += `<path d="${p}" fill="url(#dp)" opacity=".28"/><path d="${p}" fill="none" stroke="${INK}" stroke-width="1.3" stroke-dasharray="1.5 3.2" stroke-linecap="round" opacity=".85"/>`;
  s += `<path d="${guard}" fill="url(#dp)" opacity=".2"/><path d="${guard}" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="1 4" stroke-linecap="round" opacity=".55"/>`;
  s += `<path d="M${NUT} ${eTop(NUT)}L${NECK_END} ${eTop(NECK_END)}L${NECK_END} ${eBot(NECK_END)}L${NUT} ${eBot(NUT)}Z" fill="url(#dp)" opacity=".13"/>`;
  s += `<path d="M${NUT} ${eTop(NUT)}L${NECK_END} ${eTop(NECK_END)}M${NUT} ${eBot(NUT)}L${NECK_END} ${eBot(NECK_END)}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="1.5 3" stroke-linecap="round" opacity=".7"/>`;
  s += `<line x1="${NUT}" y1="${eTop(NUT)}" x2="${NUT}" y2="${eBot(NUT)}" stroke="${INK}" stroke-width="3.4"/>`;
  for (let n = 1; n <= 22; n++) { const x = fretX(n); s += `<line x1="${f1(x)}" y1="${f1(eTop(x))}" x2="${f1(x)}" y2="${f1(eBot(x))}" stroke="${INK}" stroke-width="1" opacity=".42"/>`; }
  for (const n of [3, 5, 7, 9]) s += `<circle cx="${f1((fretX(n - 1) + fretX(n)) / 2)}" cy="${CY}" r="2.6" fill="${INK}" opacity=".4"/>`;
  { const xm = (fretX(11) + fretX(12)) / 2; s += `<circle cx="${f1(xm)}" cy="${CY - 13}" r="2.6" fill="${INK}" opacity=".4"/><circle cx="${f1(xm)}" cy="${CY + 13}" r="2.6" fill="${INK}" opacity=".4"/>`; }
  for (const n of [1, 3, 5, 7, 9, 12]) nums += `<text x="${f1(1200 - (fretX(n - 1) + fretX(n)) / 2)}" y="${CY + 72}" font-size="13" fill="${DIM}" text-anchor="middle">${n}</text>`;
  // tuners: seven in a row on the top edge; the string nearest the nut goes to the nearest tuner
  for (let i = 0; i < 7; i++) {
    const px = 152 - i * 15, py = CY - 31 - i * 0.2;
    s += `<line x1="${NUT}" y1="${f1(sy(i, NUT))}" x2="${px}" y2="${f1(py)}" stroke="${INK}" stroke-width="${SW[i] * 0.8}" opacity=".35"/><circle cx="${px}" cy="${f1(py)}" r="3.4" fill="${BG}" stroke="${INK}" stroke-width="1.2"/><rect x="${px - 3}" y="${f1(py - 14)}" width="6" height="9" rx="2.5" fill="${BG}" stroke="${INK}" stroke-width="1.1"/>`;
  }
  // three single-coil pickups (the bridge one is angled, like a real Strat)
  [[835, 0], [900, 0], [965, -7]].forEach(([px, a]) => {
    s += `<g transform="rotate(${a} ${px} ${CY})"><rect x="${px - 8}" y="${CY - 44}" width="16" height="88" rx="6" fill="${BG}" stroke="${INK}" stroke-width="1.2" opacity=".92"/>`;
    for (let i = 0; i < 7; i++) s += `<circle cx="${px}" cy="${f1(sy(i, px))}" r="1.6" fill="${INK}" opacity=".8"/>`;
    s += `</g>`;
  });
  // vintage tremolo: plate with seven saddles, and a screw at each end
  s += `<rect x="${BR - 14}" y="${CY - 44}" width="30" height="88" rx="3" fill="${BG}" stroke="${INK}" stroke-width="1.3"/>`;
  for (let i = 0; i < 7; i++) s += `<rect x="${BR - 6}" y="${f1(sy(i, BR) - 2.2)}" width="13" height="4.4" rx="1.2" fill="${INK}" opacity=".7"/>`;
  s += `<circle cx="${BR + 1}" cy="${CY - 37}" r="2" fill="${INK}" opacity=".6"/><circle cx="${BR + 1}" cy="${CY + 37}" r="2" fill="${INK}" opacity=".6"/>`;
  // volume + two tones on the diagonal, and the five-way switch
  [[1046, 270], [1080, 283], [1114, 295]].forEach(([kx, ky]) => { s += `<circle cx="${kx}" cy="${ky}" r="9.5" fill="${BG}" stroke="${INK}" stroke-width="1.3"/><circle cx="${kx}" cy="${ky}" r="5.5" fill="none" stroke="${INK}" stroke-width=".8" opacity=".5"/><line x1="${kx}" y1="${ky}" x2="${kx + 5}" y2="${ky - 7}" stroke="${HOT}" stroke-width="1.7" stroke-linecap="round"/>`; });
  s += `<rect x="1060" y="246" width="30" height="9" rx="3" fill="${BG}" stroke="${INK}" stroke-width="1.2"/><rect x="1068" y="243" width="5" height="15" rx="2" fill="${HOT}" opacity=".9"/>`;
  s += `</g>`;
  let strs = '';
  for (let i = 0; i < 7; i++) strs += `<line x1="${NUT}" y1="${f1(sy(i, NUT))}" x2="${BR}" y2="${f1(sy(i, BR))}" stroke="${INK}" stroke-width="${SW[i]}" opacity=".6"/>`;
  return MIR(s + (strings ? `<g style="animation:fin .6s ease-out 1.2s both">${strs}</g>` : '')) + nums;
}
/** geometry shared with the interactive page (original, un-mirrored coordinates) */
export const GEOM = { NUT, BR, CY, SW, NAMES, NECK_END: 775, fretX, sy, W };

export function guitarScene(cal) {
  const weeks = cal.weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })));
  while (weeks.length && weeks[0].length < 7) weeks[0].unshift({ date: weeks[0][0].date, count: 0 });
  const NW = weeks.length, X0 = 130, X1 = 1150, pitch = (X1 - X0) / NW, TY0 = 384, TG = 19;
  const wsum = weeks.map((w) => w.reduce((s, c) => s + c.count, 0)), maxW = Math.max(...wsum, 1);
  // time-warp: quiet weeks fly by, weeks with commits linger
  const wt = wsum.map((v) => (v > 0 ? 0.34 : 0.05)), rawT = wt.reduce((a, b) => a + b, 0);
  const DUR = Math.min(10, Math.max(6.5, rawT)), kk = DUR / rawT, START = 0.7, TAIL = 1.3, P = f2(START + DUR + TAIL);
  const ct = []; { let a = 0; wt.forEach((v) => { ct.push(a); a += v * kk; }); }
  const tAt = (w) => f2(START + ct[w] + (wt[w] * kk) / 2);
  const loop = makeLoop(P), T = makeTyper();
  const END = P - 0.4, HOLD = P - 1.1; // everything resets in the last second of the cycle
  const total = weeks.flat().reduce((s, c) => s + c.count, 0);

  let tabStr = '', tabBright = '', tabLab = '', months = '', bars = '', tabNotes = '', fx = '';
  const events = [], perString = [[], [], [], [], [], [], []];
  for (let d = 0; d < 7; d++) {
    const y = TY0 + d * TG;
    tabStr += `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="${DIM}" stroke-width="1" stroke-dasharray="1 5" stroke-linecap="round"/>`;
    tabBright += `<line x1="${X0}" y1="${y}" x2="${X1}" y2="${y}" stroke="${INK}" stroke-width="1.3" opacity=".7"/>`;
    tabLab += `<text x="${X0 - 18}" y="${y + 5}" font-size="13" fill="${DIM}" text-anchor="end">${NAMES[d]}</text><text x="${X0 - 7}" y="${y + 5}" font-size="13" fill="${DIM}">|</text>`;
  }
  let lastM = -1; const rn = rng(5);
  weeks.forEach((wk, w) => {
    const cx = X0 + (w + 0.5) * pitch, t = tAt(w);
    const m = new Date(wk[0].date + 'T00:00:00Z').getUTCMonth();
    if (m !== lastM) { lastM = m; const mx = X0 + w * pitch; months += `<line x1="${f1(mx)}" y1="${TY0 - 14}" x2="${f1(mx)}" y2="${TY0 + 6 * TG + 14}" stroke="${LINE}" stroke-width="1.2"/><text x="${f1(mx + 4)}" y="${TY0 + 6 * TG + 33}" font-size="12" fill="${DIM}">${MN[m]}</text>`; }
    const nsq = Math.max(1, Math.round((wsum[w] / maxW) * 8));
    for (let k = 0; k < nsq; k++) {
      const st = wsum[w] ? `--c:${INK};${loop.kf([[t, 'fill:' + DIM + ';opacity:.4'], [t + 0.35, 'fill:' + INK + ';opacity:1'], [HOLD, 'fill:' + INK + ';opacity:1'], [END, 'fill:' + DIM + ';opacity:.4']])}` : `opacity:.3`;
      bars += `<rect x="${f1(cx - 3.5)}" y="${f1(TY0 + 6 * TG + 80 - k * 6)}" width="7" height="4" rx="1" fill="${DIM}" style="${st}"/>`;
    }
    wk.forEach((c, d) => {
      if (!c.count) return;
      const hot = c.count >= 3, col = hot ? HOT : ACCENT, y = TY0 + d * TG, fr = Math.min(c.count, 12);
      events.push(t); perString[d].push(t);
      const noteAnim = loop.kf([[t, 'opacity:.35;transform:scale(1)'], [t + 0.14, 'opacity:1;transform:scale(1.5)'], [t + 0.9, 'opacity:1;transform:scale(1)'], [HOLD, 'opacity:1;transform:scale(1)'], [END, 'opacity:.35;transform:scale(1)']]);
      tabNotes += `<g transform="translate(${f1(cx)} ${y})"><g class="nb" style="${noteAnim}"><rect x="-9" y="-10" width="18" height="20" rx="3" fill="${CARD}"/><text y="5" font-size="${c.count > 9 ? 13 : 15}" font-weight="700" text-anchor="middle" fill="${hot ? HOT : INK}">${c.count}</text></g></g>`;
      const xf = (fretX(fr - 1) + fretX(fr)) / 2, yf = sy(d, xf);
      const fg = loop.kf([[t, 'opacity:1;transform:scale(1.7)'], [t + 0.24, 'opacity:1;transform:scale(1)'], [t + 1.7, 'opacity:0;transform:scale(1)']], 'opacity:0;transform:scale(1.7)');
      const ring = loop.kf([[t, 'opacity:.9;transform:scale(.6)'], [t + 1, 'opacity:0;transform:scale(3.4)']], 'opacity:0;transform:scale(.6)');
      const fl = loop.kf([[t, 'opacity:0'], [t + 0.18, 'opacity:1'], [t + 1.4, 'opacity:1'], [t + 1.9, 'opacity:0']]);
      fx += `<g transform="translate(${f1(1200 - xf)} ${f1(yf)})"><circle class="pv" r="6" fill="${col}" style="opacity:0;${fg}"/><circle class="pv" r="6" fill="none" stroke="${col}" stroke-width="1.6" style="opacity:0;${ring}"/><text y="-17" font-size="13" font-weight="700" text-anchor="middle" fill="${col}" style="opacity:0;${fl}">${NAMES[d]} · fret ${fr}</text></g>`;
      const mx = 840 + rn() * 130;
      if (events.length <= 24 || events.length % 3 === 0) {
        const mus = loop.kf([[t, 'opacity:0;transform:translate(0,0)'], [t + 0.2, 'opacity:1;transform:translate(2px,-8px)'], [t + 2, 'opacity:0;transform:translate(16px,-60px)']], 'opacity:0;transform:translate(0,0)');
        fx += `<g transform="translate(${f1(1200 - mx)} ${CY - 50})"><g style="opacity:0;${mus}"><ellipse rx="3.8" ry="2.8" transform="rotate(-20)" fill="${col}"/><path d="M3.4 -1.2V-14q4.5 1 5.5 7" fill="none" stroke="${col}" stroke-width="1.5"/></g></g>`;
      }
    });
  });

  // vibrating strings: SMIL path morph per string, looping with the cycle
  let vib = '';
  for (let i = 0; i < 7; i++) {
    const ts = perString[i]; if (!ts.length) continue;
    const x1 = NUT, y1 = f1(sy(i, NUT)), x2 = BR, y2 = f1(sy(i, BR)), mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    const q = (dy) => `M${x1} ${y1} Q${mx} ${f1(my + dy)} ${x2} ${y2}`, A = 15;
    const burst = [[0.05, A], [0.15, -A * 0.8], [0.25, A * 0.55], [0.37, -A * 0.38], [0.5, A * 0.22], [0.65, -A * 0.1], [0.9, 0]];
    const pts = [[0, 0]], iv = [];
    ts.forEach((te, k) => {
      const nxt = ts[k + 1] ?? Infinity;
      pts.push([te, 0]);
      for (const [dt, a] of burst) if (te + dt < nxt - 0.01) pts.push([te + dt, a]);
      const end = Math.min(te + 0.9, nxt);
      if (iv.length && iv[iv.length - 1][1] >= te - 1e-6) iv[iv.length - 1][1] = end; else iv.push([te, end]);
    });
    pts.sort((a, b) => a[0] - b[0]);
    const vals = pts.map(([, a]) => q(a)), kts = pts.map(([t]) => f3(Math.min(t / P, 0.999)));
    if (kts[kts.length - 1] < 1) { vals.push(q(0)); kts.push(1); }
    const ov = [[0, 0]]; iv.forEach(([a, b]) => { ov.push([a, 1]); ov.push([b, 0]); });
    vib += `<path d="${q(0)}" fill="none" stroke="${INK}" stroke-width="${SW[i] + 0.9}" opacity="0" stroke-linecap="round"><animate attributeName="d" values="${vals.join(';')}" keyTimes="${kts.join(';')}" dur="${P}s" repeatCount="indefinite"/><animate attributeName="opacity" values="${ov.map((o) => o[1]).join(';')}" keyTimes="${ov.map((o) => f3(Math.min(o[0] / P, 0.999))).join(';')}" calcMode="discrete" dur="${P}s" repeatCount="indefinite"/></path>`;
  }

  // counter: one text per count, each visible between its note and the next
  let counter = '';
  const sorted = events.slice().sort((a, b) => a - b), N = sorted.length;
  if (N <= 40) {
    for (let k = 0; k <= N; k++) {
      const a = k === 0 ? 0 : sorted[k - 1], b = k === N ? END : sorted[k];
      const on = 'opacity:1', off = 'opacity:0', steps = [];
      if (a > 0) steps.push([a - 0.01, off]);
      steps.push([a, on], [Math.max(b - 0.01, a + 0.005), on], [b, off]);
      counter += `<text x="${W - 48}" y="72" font-size="15" text-anchor="end" fill="${ACCENT}" style="opacity:0;${loop.kf(steps, a > 0 ? off : on)}">notes played · ${k} / ${N}</text>`;
    }
  }

  const phKF = [[0, `transform:translateX(${X0}px);opacity:0`], [START - 0.05, `transform:translateX(${X0}px);opacity:0`], [START, `transform:translateX(${X0}px);opacity:1`]]
    .concat(ct.map((c, w) => [START + c, `transform:translateX(${f1(X0 + w * pitch)}px);opacity:1`]))
    .concat([[START + DUR, `transform:translateX(${X1}px);opacity:1`], [START + DUR + 0.3, `transform:translateX(${X1}px);opacity:0`]]);
  const trail = loop.anim('width', [[0, 0], [START, 0]].concat(ct.map((c, w) => [START + c, f1(w * pitch)])).concat([[START + DUR, f1(NW * pitch)], [P, f1(NW * pitch)]]));
  const brightFade = loop.kf([[0, 'opacity:1'], [HOLD, 'opacity:1'], [END, 'opacity:0'], [P - 0.01, 'opacity:0']]);

  const css = `${BASECSS}${T.css || ''}${loop.css}
.nb,.pv{transform-box:fill-box;transform-origin:center}`;
  const legend = `<g style="animation:fin .8s ease-out 1.4s both" font-size="15" fill="${DIM}"><text x="500" y="302"><tspan fill="${ACCENT}">strings</tspan> = weekdays, sun on top → sat at the bottom</text><text x="500" y="326"><tspan fill="${ACCENT}">fret</tspan>    = commits that day (capped at 12)</text><text x="500" y="350"><tspan fill="${ACCENT}">tab</tspan>     = the sheet music for the year, left → right</text></g>`;
  const body = `${stars(45, W - 20, 300, 21, 10, 60)}
<text x="48" y="44" font-size="20" fill="${ACCENT}" style="animation:fin .4s ease-out .3s both">hitarth@github:~$</text>
${T.typed({ x: 48 + 20 * 0.6 * 18 + 8, y: 44, text: './play --year', size: 20, t: 0.7, dur: 0.8 })}
<text x="${W - 48}" y="44" font-size="15" fill="${DIM}" text-anchor="end">last 12 months · ${total} contributions</text>
${counter}
${guitar()}${legend}${MIR(vib)}${fx}
<clipPath id="tc"><rect x="${X0}" y="${TY0 - 22}" width="0" height="${6 * TG + 44}">${trail}</rect></clipPath>
<defs><linearGradient id="pg" x1="0" x2="1"><stop offset="0" stop-color="${ACCENT}" stop-opacity="0"/><stop offset="1" stop-color="${ACCENT}" stop-opacity=".22"/></linearGradient></defs>
${tabLab}${tabStr}<g style="${brightFade}"><g clip-path="url(#tc)">${tabBright}</g></g>${months}
<g style="opacity:0;${loop.kf(phKF)}"><rect x="-1" y="${TY0 - 20}" width="2" height="${6 * TG + 40}" fill="${ACCENT}"/><rect x="-46" y="${TY0 - 20}" width="46" height="${6 * TG + 40}" fill="url(#pg)"/></g>
${tabNotes}${bars}`;
  return { svg: wrap(W, H, css, body, `Electric guitar playing ${total} GitHub contributions from the last year`), P, events: N, total };
}
