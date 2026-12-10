// Pinned-project entries, plain text-link buttons and the section heading. No boxes, borders or fills.
import { INK, DIM, ACCENT, HOT, PURPLE, f1, f2, esc, wrap, BASECSS, makeTyper } from './lib.mjs';

const LANG = { Python: ACCENT, TypeScript: PURPLE, JavaScript: HOT, 'Jupyter Notebook': HOT, C: DIM, HTML: HOT, CSS: PURPLE };

function wrapWords(text, width, maxLines) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' '); const lines = []; let cur = '';
  for (const w of words) { if ((cur + ' ' + w).trim().length > width) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { const cut = lines.slice(0, maxLines); let last = cut[maxLines - 1]; if (last.length > width - 1) last = last.slice(0, width - 1); cut[maxLines - 1] = last.replace(/[ ,.;:·-]+$/, '') + '…'; return cut; }
  return lines;
}

/** One pinned repository: just text, with a thin blue-to-pink rule on the left. */
export function projectCard(p, idx) {
  const W = 590, H = 210;
  const desc = wrapWords(p.description || 'No description yet.', 56, 4);
  const lang = p.primaryLanguage?.name, lc = LANG[lang] || DIM, d0 = 0.5 + idx * 0.25;
  const cta = p.homepageUrl ? 'live + repo ↗' : 'open repo ↗';
  const body = `<defs><linearGradient id="rl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ACCENT}"/><stop offset="1" stop-color="${HOT}"/></linearGradient></defs>
<rect x="2" y="8" width="2.5" height="${H - 20}" rx="1.2" fill="url(#rl)" style="animation:fin .6s ease-out ${f2(d0)}s both"/>
<g style="animation:fin .5s ease-out ${f2(d0)}s both"><text x="26" y="34" font-size="24" font-weight="700" fill="${ACCENT}">${esc(p.name)}</text><text x="${f1(26 + p.name.length * 14.6 + 10)}" y="34" font-size="22" fill="${HOT}">↗</text></g>
<text x="26" y="58" font-size="14" fill="${DIM}" style="animation:fin .5s ease-out ${f2(d0 + 0.15)}s both">${esc(p.nameWithOwner)}</text>
${desc.map((l, i) => `<text x="26" y="${94 + i * 23}" font-size="16" fill="${INK}" style="animation:fin .35s ease-out ${f2(d0 + 0.3 + i * 0.16)}s both">${esc(l)}</text>`).join('')}
<g style="animation:fin .5s ease-out ${f2(d0 + 1.0)}s both" font-size="15">
${lang ? `<circle cx="32" cy="${H - 20}" r="5" fill="${lc}"/><text x="46" y="${H - 15}" fill="${DIM}">${esc(lang)}</text>` : ''}
<text x="${W - 8}" y="${H - 15}" text-anchor="end" fill="${HOT}">${cta}</text></g>`;
  return wrap(W, H, BASECSS, body, `Project: ${p.name}`);
}

/** A plain text link: label in blue, a dotted underline and a small pink arrow. No fill, no border. */
export function linkButton(label) {
  const size = 19, w = Math.ceil(label.length * size * 0.6) + 34, H = 44;
  const css = `@keyframes nudge{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-3px)}}.ar{animation:nudge 2.4s ease-in-out infinite}`;
  const body = `<text x="4" y="27" font-size="${size}" font-weight="600" fill="${ACCENT}">${esc(label)}</text>
<text class="ar" x="${w - 22}" y="27" font-size="${size}" font-weight="700" fill="${HOT}">↗</text>
<line x1="4" y1="35" x2="${w - 26}" y2="35" stroke="${HOT}" stroke-width="1.4" stroke-dasharray="1.5 4.5" stroke-linecap="round"/>`;
  return { svg: wrap(w, H, css, body, label), w, H };
}

/** Terminal-style section heading: "$ ls ~/projects" */
export function heading(cmd) {
  const T = makeTyper(); const W = 600, H = 48;
  const prompt = 'hitarth@github:~$', px = (W - (prompt.length + 1 + cmd.length) * 20 * 0.6) / 2;
  const body = `<text x="${f1(px)}" y="32" font-size="20" fill="${ACCENT}" style="animation:fin .4s ease-out .1s both">${prompt}</text>${T.typed({ x: f1(px + (prompt.length + 1) * 12), y: 32, text: cmd, size: 20, fill: HOT, t: 0.4, dur: 0.8 })}`;
  return wrap(W, H, BASECSS, body, cmd);
}
