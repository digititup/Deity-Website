// Locations: stylised glowing map of Nepal + list grouped by city. Data: data.js → LOCATIONS, NEPAL
import { LOCATIONS, NEPAL, CONTACT } from './data.js';

const svg = document.querySelector('#map'), list = document.querySelector('#city-list');
// equirectangular projection with cos(lat) correction, into a 100-wide viewBox
const LON0 = 79.9, LON1 = 88.35, LAT0 = 26.2, LAT1 = 30.55, K = Math.cos(28.3 * Math.PI / 180);
const W = 100, H = W * (LAT1 - LAT0) / ((LON1 - LON0) * K);
const px = (lon, lat) => [(lon - LON0) / (LON1 - LON0) * W, (LAT1 - lat) / (LAT1 - LAT0) * H];
svg.setAttribute('viewBox', `0 0 ${W} ${H.toFixed(2)}`);
const ns = 'http://www.w3.org/2000/svg';
const mk = (tag, attrs, parent = svg) => { const e = document.createElementNS(ns, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };

const defs = mk('defs', {});
const pat = mk('pattern', { id: 'dots', width: 1.1, height: 1.1, patternUnits: 'userSpaceOnUse' }, defs);
mk('circle', { cx: .55, cy: .55, r: .22, fill: 'rgba(245,197,24,.55)' }, pat);
const d = 'M' + NEPAL.map(([a, b]) => px(a, b).map(v => v.toFixed(2)).join(',')).join('L') + 'Z';
mk('path', { d, class: 'nepal-shape' });

// group locations by city
const cities = [...new Set(LOCATIONS.map(l => l.city))].map(city => ({ city, shops: LOCATIONS.filter(l => l.city === city) }));
const pins = {};
cities.forEach(c => {
  const lead = c.shops.find(s => s.hq) || c.shops[0];
  const [x, y] = px(lead.lon, lead.lat);
  const g = mk('g', { class: 'pin-g' + (lead.hq ? ' hq' : ''), tabindex: 0, role: 'button', 'aria-label': c.city });
  mk('circle', { cx: x, cy: y, r: 1.2, class: 'pulse' }, g);
  mk('circle', { cx: x, cy: y, r: lead.hq ? 1.2 : .9, class: 'core' }, g);
  const t = mk('text', { x: x + 1.8, y: y + .7 }, g); t.textContent = c.city + (lead.hq ? ' · HQ' : '');
  g.addEventListener('click', () => select(c.city, true));
  g.addEventListener('keydown', e => e.key === 'Enter' && select(c.city, true));
  pins[c.city] = g;
});

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
list.innerHTML = cities.map((c, i) => `
  <div class="city reveal d${i % 4}" data-city="${esc(c.city)}">
    <button type="button"><span><strong>${esc(c.city)}</strong>${c.shops.some(s => s.hq) ? '<span class="badge">HQ</span>' : ''}<br><small>${c.shops.length} location${c.shops.length > 1 ? 's' : ''}</small></span><span aria-hidden="true">＋</span></button>
    <div class="shops" hidden>${c.shops.map(s => `
      <div class="shop"><b>${esc(s.name)}${s.hq ? '<span class="badge">Wholesale</span>' : ''}</b>
        <span>${esc(s.area)}, ${esc(s.city)}${s.note ? ' · ' + esc(s.note) : ''}</span>
        <div class="acts">
          <a href="${s.map || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.area + ', ' + s.city + ', Nepal')}`}" target="_blank" rel="noopener">Directions ↗</a>
          <a href="https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(`Hi Deity, where can I buy Deity in ${s.area}, ${s.city}?`)}" target="_blank" rel="noopener">Ask on WhatsApp ↗</a>
        </div></div>`).join('')}
    </div>
  </div>`).join('');

function select(city, scroll) {
  document.querySelectorAll('.city').forEach(el => {
    const on = el.dataset.city === city;
    el.classList.toggle('active', on); el.querySelector('.shops').hidden = !on;
    el.querySelector('button span[aria-hidden]').textContent = on ? '－' : '＋';
    if (on && scroll && innerWidth > 900) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  Object.entries(pins).forEach(([c, g]) => g.classList.toggle('active', c === city));
}
list.addEventListener('click', e => { const b = e.target.closest('.city > button'); if (b) { const c = b.parentElement; select(c.classList.contains('active') ? null : c.dataset.city); } });
select('Kathmandu');
import('./site.js' + new URL(import.meta.url).search).then(m => m.observeReveals(list));
