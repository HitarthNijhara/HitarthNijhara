// Builds every image (dark and light variants) into dist/ and regenerates README.md from live data.
// Run with no arguments. The generators read THEME from the environment, so each theme is built in its own process.
import fs from 'fs';
import { execFileSync } from 'child_process';
import { ROOT, THEME, esc } from './lib.mjs';

const OWNER = process.env.PROFILE_LOGIN || 'HitarthNijhara';
const RAW = `https://raw.githubusercontent.com/${OWNER}/${OWNER}/output`;
const SITE = 'https://hitarthnijhara.vercel.app';
const MAIL = 'hitarth28930@gmail.com';
const cal = JSON.parse(fs.readFileSync(ROOT + '/data/contributions.json', 'utf8'));
const pinned = JSON.parse(fs.readFileSync(ROOT + '/data/pinned.json', 'utf8'));

if (process.env.BUILD_THEME_ONLY) {
  const { hero } = await import('./gen-hero.mjs');
  const { guitarScene } = await import('./gen-guitar.mjs');
  const { photoScene } = await import('./gen-photo.mjs');
  const { projectCard, linkButton, heading } = await import('./gen-misc.mjs');
  const put = (name, svg) => { fs.writeFileSync(`${ROOT}/dist/${name}-${THEME}.svg`, svg); console.log(`${name}-${THEME}.svg`.padEnd(26), (svg.length / 1024).toFixed(0) + ' KB'); };
  put('hero', hero()); put('photo', photoScene()); put('guitar', guitarScene(cal).svg);
  put('heading-projects', heading('ls ~/projects'));
  put('link-portfolio', linkButton('portfolio').svg); put('link-mail', linkButton('mail me').svg);
  pinned.forEach((p, i) => put(`project-${i + 1}`, projectCard(p, i)));
  process.exit(0);
}

fs.rmSync(ROOT + '/dist', { recursive: true, force: true });
fs.mkdirSync(ROOT + '/dist', { recursive: true });
for (const t of ['dark', 'light']) execFileSync(process.execPath, [new URL(import.meta.url).pathname], { env: { ...process.env, THEME: t, BUILD_THEME_ONLY: '1' }, stdio: 'inherit' });

const pic = (name, alt, attrs = '') => `<picture><source media="(prefers-color-scheme: dark)" srcset="${RAW}/${name}-dark.svg"><img src="${RAW}/${name}-light.svg" alt="${esc(alt)}" ${attrs}></picture>`;
const cardW = pinned.length > 1 ? '49%' : '60%';
const cards = pinned.map((p, i) => `<a href="${p.homepageUrl || p.url}">${pic(`project-${i + 1}`, `${p.name}: ${(p.description || '').slice(0, 120)}`, `width="${cardW}"`)}</a>`).join('\n');
const links = `<a href="${SITE}">${pic('link-portfolio', 'portfolio: hitarthnijhara.vercel.app', 'height="44"')}</a>&nbsp;&nbsp;&nbsp;&nbsp;<a href="mailto:${MAIL}">${pic('link-mail', 'mail: ' + MAIL, 'height="44"')}</a>`;
const readme = `<div align="center">

<p>${pic('hero', 'Hitarth Nijhara: a braille portrait over a starfield, with a typed terminal prompt', 'width="100%"')}</p>

<p>${links}</p>

<p>${pic('photo', 'Photo of Hitarth Nijhara developing from halftone dots, with his course, university and tech stack beside it', 'width="100%"')}</p>

<p>${pic('guitar', 'A right-handed Stratocaster playing the last year of GitHub contributions: strings are weekdays, frets are commit counts', 'width="100%"')}</p>

<p>${pic('heading-projects', 'projects', 'width="46%"')}</p>

<p>${cards}</p>

<p>${links}</p>

</div>
`;
fs.writeFileSync(ROOT + '/README.md', readme);
console.log('README.md written,', pinned.length, 'pinned project(s)');
