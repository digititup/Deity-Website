// Privacy page: tilt the phone and watch the screen go dark beyond the viewing angle.
const r = document.querySelector('#angle'), phone = document.querySelector('.phone'), out = document.querySelector('#angle-out');
if (r && phone) {
  const set = v => {
    const a = +v, dark = Math.min(1, Math.max(0, (Math.abs(a) - 18) / 22)); // clear head-on, black past ~40°
    phone.style.setProperty('--a', a + 'deg'); phone.style.setProperty('--dark', dark.toFixed(3));
    r.style.setProperty('--p', ((a + 60) / 120 * 100) + '%');
    out.textContent = (a > 0 ? '+' : '') + a + '°';
  };
  r.addEventListener('input', () => set(r.value));
  // gentle auto-sweep until the visitor touches the slider
  let t0 = null, user = false; r.addEventListener('pointerdown', () => user = true);
  const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !t0) { t0 = performance.now(); sweep(); } });
  io.observe(phone);
  function sweep() { if (user) return; const v = Math.round(Math.sin((performance.now() - t0) / 1400) * 55); r.value = v; set(v); requestAnimationFrame(sweep); }
  set(0);
}
