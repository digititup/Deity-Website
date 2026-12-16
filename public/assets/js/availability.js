// Availability: which phone models each product is stocked for. Data: data.js → MODELS
import { MODELS, PRODUCTS, STATUS, waLink, orderText } from './data.js';

const grid = document.querySelector('#avail-grid'), q = document.querySelector('#q'), tabs = [...document.querySelectorAll('.tabs button')];
const params = new URLSearchParams(location.search);
let product = PRODUCTS[params.get('product')] ? params.get('product') : 'hd-plus';
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function render() {
  tabs.forEach(t => t.classList.toggle('on', t.dataset.p === product));
  const term = q.value.trim().toLowerCase();
  const rows = MODELS.filter(m => m.stock[product] && (`${m.brand} ${m.model}`).toLowerCase().includes(term));
  if (!rows.length) {
    const link = waLink(`Namaste Deity! Do you have ${PRODUCTS[product].full} for ${q.value || 'my phone'}?`);
    grid.innerHTML = `<div class="empty" style="grid-column:1/-1">Not listed yet. <a class="gold" href="${link}" target="_blank" rel="noopener">Ask us on WhatsApp →</a></div>`;
    return;
  }
  grid.innerHTML = rows.map((m, i) => {
    const st = m.stock[product];
    const link = waLink(orderText(PRODUCTS[product].full, m.model));
    return `<a class="avail" href="${link}" target="_blank" rel="noopener" style="animation-delay:${Math.min(i, 24) * 22}ms">
      <div><small>${esc(m.brand)}</small><strong>${esc(m.model)}</strong></div>
      <div style="text-align:right"><span class="st ${st}"><i class="dot ${st}"></i>${STATUS[st]}</span><br><span class="order-link">Order on WhatsApp →</span></div>
    </a>`;
  }).join('');
}
tabs.forEach(t => t.addEventListener('click', () => { product = t.dataset.p; history.replaceState(null, '', `?product=${product}`); render(); }));
q.addEventListener('input', render);
render();

// phone photos: tap to search that model
document.querySelectorAll('.ph').forEach(b => b.addEventListener('click', () => {
  q.value = b.dataset.q; render();
  grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));
