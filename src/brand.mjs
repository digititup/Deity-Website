// Deity brand marks as vector SVG, from the brand kit (deity_teaser/assets/brand_kit.html):
// the traced icon + the DEITY wordmark letterforms (cap height 100, 52-unit gaps, gold top bar on the E).
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const IMG = fileURLToPath(new URL('../public/assets/img/', import.meta.url));
const iconSrc = readFileSync(IMG + 'icon.svg', 'utf8');
export const ICON_PATH = iconSrc.match(/<path[^>]*d="([^"]+)"/)[1]; // viewBox 0 0 1482 2784

const LETTERS = {
  D: [92, 'M0 0H52Q92 0 92 40V60Q92 100 52 100H0ZM22 22V78H50Q70 78 70 58V42Q70 22 50 22Z'],
  E: [80, 'M0 39H80V60H22V78H80V100H0Z', 'M0 0H80V22H0Z'], // body, gold bar
  I: [22, 'M0 0H22V100H0Z'],
  T: [90, 'M0 0H90V22H56V100H34V22H0Z'],
  Y: [100, 'M0 0H26L50 33L74 0H100L61 53V100H39V53Z'],
};
const GAP = 52;
// wordmark paths laid out in one coordinate space: width 592, height 100
export function wordmarkPaths() {
  let x = 0; const body = [], bar = [];
  for (const c of 'DEITY') {
    const [w, d, b] = LETTERS[c];
    body.push(`<path transform="translate(${x} 0)" d="${d}" fill-rule="evenodd"/>`);
    if (b) bar.push(`<path transform="translate(${x} 0)" d="${b}"/>`);
    x += w + GAP;
  }
  return { body: body.join(''), bar: bar.join(''), width: x - GAP };
}
const WM = wordmarkPaths();

// <symbol>s injected once per page; styled from CSS through custom properties
export const SYMBOLS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">
<defs>
  <linearGradient id="g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".45" stop-color="#f5c518"/><stop offset="1" stop-color="#c8900e"/></linearGradient>
  <linearGradient id="g-white" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#f3efe6"/><stop offset="1" stop-color="#cfc8b8"/></linearGradient>
  <symbol id="s-icon" viewBox="0 0 1482 2784"><path fill-rule="evenodd" style="fill:var(--icon-fill,url(#g-gold))" d="${ICON_PATH}"/></symbol>
  <symbol id="s-wm" viewBox="-3 -3 ${WM.width + 6} 106"><g style="fill:var(--wm-fill,url(#g-white));stroke:var(--wm-stroke,url(#g-white));stroke-width:var(--wm-sw,3);stroke-linejoin:round">${WM.body}</g><g style="fill:var(--wm-bar,url(#g-gold));stroke:var(--wm-bar-stroke,url(#g-gold));stroke-width:var(--wm-sw,3);stroke-linejoin:round">${WM.bar}</g></symbol>
  <symbol id="s-lockup" viewBox="0 0 1010 1300">
    <use href="#s-icon" x="225" y="0" width="560" height="1052"/>
    <use href="#s-wm" x="0" y="1110" width="1010" height="180"/>
  </symbol>
</defs></svg>`;
export const icon = (cls = '') => `<svg class="${cls}" viewBox="0 0 1482 2784" aria-hidden="true"><use href="#s-icon"/></svg>`;
export const wordmark = (cls = '') => `<svg class="${cls}" viewBox="-3 -3 ${WM.width + 6} 106" role="img" aria-label="Deity"><use href="#s-wm"/></svg>`;
export const lockup = (cls = '') => `<svg class="${cls}" viewBox="0 0 1010 1300" role="img" aria-label="Deity"><use href="#s-lockup"/></svg>`;

// standalone files (share images, email, other uses)
export function writeBrandFiles() {
  const defs = SYMBOLS.match(/<defs>[\s\S]*?<\/symbol>/)[0].replace(/<symbol[\s\S]*$/, '');
  const grads = SYMBOLS.match(/<linearGradient[\s\S]*?<\/linearGradient>/g).join('');
  const iconG = `<path fill-rule="evenodd" fill="url(#g-gold)" d="${ICON_PATH}"/>`;
  const wmG = (tx, ty, s) => `<g transform="translate(${tx} ${ty}) scale(${s})"><g fill="url(#g-white)" stroke="url(#g-white)" stroke-width="3" stroke-linejoin="round">${WM.body}</g><g fill="url(#g-gold)" stroke="url(#g-gold)" stroke-width="3" stroke-linejoin="round">${WM.bar}</g></g>`;
  writeFileSync(IMG + 'deity-lockup.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1010 1300"><defs>${grads}</defs><g transform="translate(225 0) scale(${560 / 1482})">${iconG}</g>${wmG(5, 1113, 1.7)}</svg>`);
  writeFileSync(IMG + 'deity-wordmark.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-3 -3 ${WM.width + 6} 106"><defs>${grads}</defs>${wmG(0, 0, 1)}</svg>`);
  // hairline outline version, used as a texture behind the 3D tin (explicit pixel size so it rasterises sharp)
  const W = WM.width + 6;
  writeFileSync(IMG + 'deity-wordmark-outline.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 4}" height="${106 * 4}" viewBox="-3 -3 ${W} 106"><g fill="rgba(255,255,255,0.035)" stroke="rgba(236,232,223,0.55)" stroke-width="0.45" stroke-linejoin="round">${WM.body}</g><g fill="#f5c518">${WM.bar}</g></svg>`);
  void defs;
}
