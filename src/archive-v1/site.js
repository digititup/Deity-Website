// Shared interactions for every page: nav, mobile menu, reveals, card tilt, cursor glow, page transitions.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fine = matchMedia('(pointer: fine)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// nav: solid after scrolling, hides on scroll down, shows on scroll up
const nav = $('.nav');
let lastY = scrollY;
addEventListener('scroll', () => {
  const y = scrollY;
  nav?.classList.toggle('scrolled', y > 30);
  if (!document.body.classList.contains('menu-open')) nav?.classList.toggle('hide', y > lastY && y > 400);
  lastY = y;
  const sb = $('.sticky-buy'); if (sb) sb.classList.toggle('show', y > innerHeight * .8 && innerHeight + y < document.body.scrollHeight - 300);
}, { passive: true });

$('.burger')?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  $('.burger').setAttribute('aria-expanded', open);
});
$$('.mobile-menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

// pages without a loader are ready at once
if (!$('.loader')) requestAnimationFrame(() => document.body.classList.add('ready'));

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
export function observeReveals(root = document) { $$('.reveal:not(.in)', root).forEach(el => io.observe(el)); }
observeReveals();

// cards: 3D tilt + spotlight that follows the cursor
if (fine && !reduced) {
  document.addEventListener('pointermove', e => {
    const c = e.target.closest?.('.card');
    if (!c) return;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.style.setProperty('--mx', x * 100 + '%'); c.style.setProperty('--my', y * 100 + '%');
    c.style.setProperty('--rx', (.5 - y) * 7 + 'deg'); c.style.setProperty('--ry', (x - .5) * 9 + 'deg');
  });
  document.addEventListener('pointerout', e => {
    const c = e.target.closest?.('.card'); if (c && !c.contains(e.relatedTarget)) { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); }
  });
  // gold buttons: light follows cursor + slight magnetic pull
  document.addEventListener('pointermove', e => {
    const b = e.target.closest?.('.btn'); if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--bx', e.clientX - r.left + 'px'); b.style.setProperty('--by', e.clientY - r.top + 'px');
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .12}px, ${(e.clientY - r.top - r.height / 2) * .2}px)`;
  });
  document.addEventListener('pointerout', e => { const b = e.target.closest?.('.btn'); if (b && !b.contains(e.relatedTarget)) b.style.transform = ''; });

  // soft gold light following the cursor
  const glow = document.createElement('div'); glow.className = 'cursor-glow'; document.body.appendChild(glow);
  let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; }, { passive: true });
  (function tick() { gx += (tx - gx) * .12; gy += (ty - gy) * .12; glow.style.transform = `translate(${gx}px, ${gy}px)`; requestAnimationFrame(tick); })();
}

// page transitions (same-site links only)
const curtain = document.createElement('div'); curtain.className = 'curtain'; document.body.appendChild(curtain);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.hash && url.pathname === location.pathname || !/\.html$|\/$/.test(url.pathname)) return;
  e.preventDefault();
  document.body.classList.add('leaving');
  setTimeout(() => { location.href = url.href; }, 380);
});
addEventListener('pageshow', () => document.body.classList.remove('leaving'));

// year
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
