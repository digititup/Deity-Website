// Unicode Devanagari → Preeti keystrokes, so Nepali can be drawn in the Aakriti font (legacy Preeti layout).
// Port of ~/.claude/skills/premium-realestate-reel/scripts/preeti.py (same rules as the Pratik site's nepali.js).
const HALANT = '्', RA = 'र';
const FULL = { 'क': 's', 'ख': 'v', 'ग': 'u', 'घ': '3', 'ङ': 'ª', 'च': 'r', 'छ': '5', 'ज': 'h', 'झ': 'em', 'ञ': '`', 'ट': '6', 'ठ': '7',
  'ड': '8', 'ढ': '9', 'ण': '0f', 'त': 't', 'थ': 'y', 'द': 'b', 'ध': 'w', 'न': 'g', 'प': 'k', 'फ': 'km', 'ब': 'a', 'भ': 'e',
  'म': 'd', 'य': 'o', 'र': '/', 'ल': 'n', 'व': 'j', 'श': 'z', 'ष': 'if', 'स': ';', 'ह': 'x' };
const HALF = { 'फ': 'Km', 'क': 'S', 'ख': 'V', 'ग': 'U', 'च': 'R', 'ज': 'H', 'ण': '0', 'त': 'T', 'थ': 'Y', 'ध': 'W', 'न': 'G', 'प': 'K', 'ब': 'A',
  'भ': 'E', 'म': 'D', 'ल': 'N', 'व': 'J', 'श': 'Z', 'ष': 'i', 'स': ':' };
const CONJ = { 'क्ष': 'If', 'त्र': 'q', 'ज्ञ': '1', 'त्त': 'Q', 'द्ध': '4', 'द्द': '2', 'द्य': 'B', 'क्त': 'Qm', 'श्र': '>' };
const CONJ_HALF = { 'क्ष': 'I' };
const VOWEL = { 'अ': 'c', 'आ': 'cf', 'इ': 'O', 'ई': 'O{', 'उ': 'p', 'ऊ': 'pm', 'ऋ': 'C', 'ए': 'P', 'ऐ': 'P]', 'ओ': 'cf]', 'औ': 'cf}' };
const MATRA = { 'ा': 'f', 'ि': 'l', 'ी': 'L', 'ु': "'", 'ू': '"', 'ृ': '[', 'े': ']', 'ै': '}', 'ो': 'f]', 'ौ': 'f}' };
const MOD = { 'ं': '+', 'ँ': 'F', 'ः': 'M' };
const DIG = { '०': ')', '१': '!', '२': '@', '३': '#', '४': '$', '५': '%', '६': '^', '७': '&', '८': '*', '९': '(' };
const PUNCT = { '।': '.', '-': '–', '—': '–', '?': '<' };
const isDeva = c => c >= 'ऀ' && c <= 'ॿ';
const half = (c, final) => (!final && HALF[c]) ? HALF[c] : FULL[c] + '\\';

export function convert(text) {
  const out = []; let i = 0; const n = text.length;
  while (i < n) {
    const ch = text[i];
    if (FULL[ch]) {
      let cl = [ch], j = i + 1;
      while (j + 1 < n && text[j] === HALANT && FULL[text[j + 1]]) { cl.push(text[j + 1]); j += 2; }
      const trailing = j < n && text[j] === HALANT; if (trailing) j++;
      const matras = [], mods = [];
      while (j < n && MATRA[text[j]]) { matras.push(text[j]); j++; }
      while (j < n && MOD[text[j]]) { mods.push(text[j]); j++; }
      const reph = cl.length > 1 && cl[0] === RA; if (reph) cl = cl.slice(1);
      const rakar = cl.length > 1 && cl[cl.length - 1] === RA; if (rakar) cl = cl.slice(0, -1);
      const wordEnd = j >= n || !isDeva(text[j]);
      const body = []; let k = 0;
      while (k < cl.length) {
        const last = k === cl.length - 1, pair = k + 1 < cl.length ? cl[k] + HALANT + cl[k + 1] : null;
        if (pair && CONJ[pair]) { body.push(k + 1 === cl.length - 1 && !trailing ? CONJ[pair] : (CONJ_HALF[pair] || CONJ[pair] + '\\')); k += 2; continue; }
        if ((cl[k] === 'ट' || cl[k] === 'ड') && k + 1 < cl.length && cl[k + 1] === cl[k]) { body.push(FULL[cl[k]] + '\\'); k++; continue; }
        body.push(last && !trailing ? FULL[cl[k]] : half(cl[k], last && wordEnd)); k++;
      }
      let s = body.join('');
      if (rakar) s += 'टठडढ'.includes(cl[cl.length - 1]) ? '«' : '|';
      const pre = matras.includes('ि') ? 'l' : '';
      let post = matras.filter(m => m !== 'ि').map(m => MATRA[m]).join('');
      if (reph) post = (post[0] === 'f' || post[0] === 'L') ? post[0] + '{' + post.slice(1) : '{' + post;
      out.push(pre + s + post + mods.map(m => MOD[m]).join('')); i = j; continue;
    }
    if (VOWEL[ch]) { let v = VOWEL[ch], jj = i + 1; while (jj < n && MOD[text[jj]]) { v += MOD[text[jj]]; jj++; } out.push(v); i = jj; continue; }
    out.push(DIG[ch] || PUNCT[ch] || MATRA[ch] || MOD[ch] || ch); i++;
  }
  return out.join('').replace(/\/'/g, '?').replace(/\/"/g, '¿');
}

const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const RUN = /[ऀ-ॿ]+(?:[\s,?!]+[ऀ-ॿ]+)*[,?!]?/g; // a Devanagari run, with its commas and a closing ? or ! (Aakriti draws those too)
// HTML for a Nepali string: real Unicode for screen readers + search, Aakriti (Preeti) for the eye.
export function np(text) {
  return text.replace(RUN, m => `<span class="sr-np">${esc(m)}</span><span class="ak" aria-hidden="true">${esc(convert(m))}</span>`);
}
