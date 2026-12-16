// Shared interactions for every page: HUD, menu, reveals, sticky buy bar, page transitions.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// HUD: solid after scrolling, hides on scroll down, returns on scroll up
const hud = $('.hud');
let lastY = scrollY;
function onScroll() {
  const y = scrollY;
  hud?.classList.toggle('solid', y > 40);
  const d = y - lastY;
  if (Math.abs(d) > 24 || y < 80) {   // only react once the scroll has really moved
    if (!document.body.classList.contains('menu-open')) hud?.classList.toggle('hide', d > 0 && y > 500);
    lastY = y;
  }
  const sb = $('.sticky-buy'); if (sb) sb.classList.toggle('show', y > innerHeight * .8 && innerHeight + y < document.body.scrollHeight - 300);
}
addEventListener('scroll', onScroll, { passive: true }); onScroll();

const menuBtn = $('.menu-btn');
menuBtn?.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  menuBtn.setAttribute('aria-expanded', open); menuBtn.querySelector('.mb-t').textContent = open ? 'Close' : 'Menu';
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); $('.menu')?.setAttribute('aria-hidden', !open);
});
const here = location.pathname.split('/').pop() || 'index.html';
$$('.menu a.m').forEach(a => { if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page'); });
$$('.menu a').forEach(a => a.addEventListener('click', () => { document.body.classList.remove('menu-open'); menuBtn?.setAttribute('aria-expanded', false); const t = menuBtn?.querySelector('.mb-t'); if (t) t.textContent = 'Menu'; }));
addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) menuBtn?.click(); });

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

// smooth, weighted wheel scrolling on desktop (touch and reduced-motion keep native scrolling)
(() => {
  if (matchMedia('(pointer: coarse)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let target = scrollY, cur = scrollY, running = false, ours = false;
  const max = () => document.documentElement.scrollHeight - innerHeight;
  function step() {
    cur += (target - cur) * .1;
    if (Math.abs(target - cur) < .5) { cur = target; running = false; }
    ours = true; scrollTo(0, cur);
    if (running) requestAnimationFrame(step);
  }
  addEventListener('wheel', e => {
    if (e.ctrlKey || document.body.classList.contains('menu-open')) return;
    e.preventDefault();
    const d = e.deltaMode === 1 ? e.deltaY * 36 : e.deltaMode === 2 ? e.deltaY * innerHeight : e.deltaY;
    if (!running) cur = target = scrollY;
    target = Math.max(0, Math.min(max(), target + d));
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: false });
  // keyboard, scrollbar, anchor jumps: follow them instead of fighting them
  addEventListener('scroll', () => { if (ours) { ours = false; return; } if (!running) cur = target = scrollY; }, { passive: true });
})();
