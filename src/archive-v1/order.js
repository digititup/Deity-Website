// "Order on website": builds the order and hands it to Deity on WhatsApp (no server needed on cPanel).
import { PRODUCTS, MODELS, CONTACT } from './data.js';

const f = document.querySelector('#order-form');
const $ = s => f.querySelector(s);
const params = new URLSearchParams(location.search);
const sum = { img: document.querySelector('#sum-img'), product: document.querySelector('#sum-product'), model: document.querySelector('#sum-model'), qty: document.querySelector('#sum-qty'), city: document.querySelector('#sum-city'), price: document.querySelector('#sum-price') };

const pre = params.get('product');
if (PRODUCTS[pre]) $(`input[name=product][value="${pre}"]`).checked = true;

function fillModels() {
  const p = f.product.value, sel = f.model, keep = sel.value || params.get('model');
  const rows = MODELS.filter(m => m.stock[p] && m.stock[p] !== 'soon');
  const brands = [...new Set(rows.map(r => r.brand))];
  sel.innerHTML = '<option value="">Select your phone</option>' + brands.map(b => `<optgroup label="${b}">${rows.filter(r => r.brand === b).map(r => `<option>${r.model}</option>`).join('')}</optgroup>`).join('') + '<option value="__other">My model isn’t listed</option>';
  if (keep && [...sel.options].some(o => o.value === keep)) sel.value = keep;
  toggleOther(); update();
}
function toggleOther() { const o = f.model.value === '__other'; $('#other-wrap').hidden = !o; f.other.required = o; }
function update() {
  const P = PRODUCTS[f.product.value];
  sum.img.src = P.pack; sum.img.alt = P.full; sum.product.textContent = P.full;
  sum.model.textContent = f.model.value === '__other' ? (f.other.value || '—') : (f.model.value || '—');
  sum.qty.textContent = f.qty.value; sum.city.textContent = f.city.value || '—';
  sum.price.textContent = P.price ? P.price + ' each' : 'Confirmed on WhatsApp';
}
f.addEventListener('change', e => { if (e.target.name === 'product') fillModels(); if (e.target.name === 'model') toggleOther(); update(); });
f.addEventListener('input', update);
f.querySelectorAll('.qty button').forEach(b => b.addEventListener('click', () => { f.qty.value = Math.max(1, Math.min(50, +f.qty.value + +b.dataset.d)); update(); }));

f.addEventListener('submit', e => {
  e.preventDefault();
  let bad = null;
  f.querySelectorAll('.field').forEach(fl => fl.classList.remove('err'));
  for (const el of f.querySelectorAll('[required]')) if (!el.value.trim()) { el.closest('.field')?.classList.add('err'); bad ||= el; }
  if (!/^(\+?977)?[-\s]?9\d{9}$/.test(f.phone.value.replace(/\s|-/g, ''))) { f.phone.closest('.field').classList.add('err'); bad ||= f.phone; }
  if (bad) { bad.focus(); toast('Please fill the highlighted fields.'); return; }
  const P = PRODUCTS[f.product.value], model = f.model.value === '__other' ? f.other.value : f.model.value;
  const lines = [
    'Hello Deity! I’d like to order:', '',
    `• Product: ${P.full}`, `• Phone model: ${model}`, `• Quantity: ${f.qty.value}`, '',
    `Name: ${f.name.value}`, `Phone: ${f.phone.value}`, `City: ${f.city.value}`, `Address: ${f.address.value}`,
    f.notes.value ? `Note: ${f.notes.value}` : '', '', '(Order placed from the Deity website)',
  ].filter((l, i, a) => l !== '' || a[i - 1] !== '');
  const url = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  toast('Opening WhatsApp to send your order…');
  setTimeout(() => window.open(url, '_blank', 'noopener') || (location.href = url), 400);
});

const t = document.querySelector('.toast');
function toast(msg) { t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 3200); }
fillModels();
