// Shared interactions for every page: HUD, menu, reveals, sticky buy bar, page transitions.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// HUD: solid after scrolling, hides on scroll down, returns on scroll up
const hud = $('.hud');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  hud?.classList.toggle('solid', y > 40);
  if (!document.body.classList.contains('menu-open')) hud?.classList.toggle('hide', y > lastY + 2 && y > 500);
  if (y < lastY - 2) hud?.classList.remove('hide');
  lastY = y;
  const sb = $('.sticky-buy'); if (sb) sb.classList.toggle('show', y > innerHeight * .8 && innerHeight + y < document.body.scrollHeight - 300);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const menuBtn = $('.menu-btn');
menuBtn?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu';
});
$$('.menu a').forEach(a => a.addEventListener('click', () => document.body.classList.remove('menu-open')));

// pages without a loader are ready at once
if (!$('.loader')) requestAnimationFrame(() => document.body.classList.add('ready'));

// reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
export function observeReveals(root = document) { $$('.reveal:not(.in)', root).forEach(el => io.observe(el)); }
observeReveals();

// page transitions (same-site page links only)
const curtain = document.createElement('div'); curtain.className = 'curtain'; document.body.appendChild(curtain);
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || url.hash && url.pathname === location.pathname || !/\.html$|\/$/.test(url.pathname)) return;
  e.preventDefault();
  document.body.classList.add('leaving');
  setTimeout(() => { location.href = url.href; }, 380);
});
addEventListener('pageshow', () => document.body.classList.remove('leaving'));

$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
