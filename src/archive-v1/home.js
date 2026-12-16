// Home: hero tin → scroll-driven unboxing → the range (HD+ · Privacy · Lens Shield)
import * as THREE from 'three';
import { createStage, glowPrint, track, clamp, isMobile, hasWebGL } from './stage.js';
import * as M from './models.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stageEl = $('#stage'), loader = $('.loader'), bar = $('.loader-bar i');
const hero = $('.hero'), unbox = $('#unbox'), range = $('#range');
const done = () => { loader?.classList.add('done'); document.body.classList.add('ready'); };
setTimeout(done, 9000); // never trap anyone behind the loader

if (!hasWebGL()) {
  document.body.classList.add('no-webgl'); done();
} else {
  try { await main(); } catch (e) { console.error(e); done(); }
}

async function main() {
  const S = createStage(stageEl, { bloom: .9 });
  const { scene, camera } = S;
  let loaded = 0; const total = 22;
  THREE.DefaultLoadingManager.onLoad = () => {};
  THREE.DefaultLoadingManager.onProgress = () => { loaded++; bar.style.width = Math.min(100, loaded / total * 100) + '%'; };

  /* ───────── build the HD+ tin as base + hinged lid ───────── */
  const [tinTop, htinBack] = await Promise.all([M.load('tin_top'), M.load('htin_back')]);
  const rig = new THREE.Group(); scene.add(rig);
  const inner = new THREE.Group(); inner.position.z = -6.4; rig.add(inner);
  const base = await M.tinBase({ back: htinBack, embossed: true }); inner.add(base);
  const hinge = new THREE.Group(); hinge.position.set(0, M.TH / 2, M.BASE_H + M.LID_H - .2); inner.add(hinge);
  const lidP = new THREE.Group(); lidP.position.set(0, -M.TH / 2, 0); hinge.add(lidP);
  const lid = await M.tinLid({ top: tinTop }); lid.rotation.x = Math.PI; lidP.add(lid);
  const lidGlow = glowPrint(lid, ['tin_lid_print'], .3);
  const pad = M.cardPad(); pad.position.set(0, 4, .55); base.add(pad);

  bar.style.width = '100%';

  /* ───────── contents + range load in the background ───────── */
  const items = {};
  const contentsReady = (async () => {
    const [card, glass, env, pouch, kit] = await Promise.all([M.card(), M.glass(), M.envelope(), M.hdPouch(), M.kit()]);
    glowPrint(card, ['card_print'], .22);
    Object.assign(items, { card, glass, env, pouch, kit });
    for (const k in items) { items[k].visible = false; inner.add(items[k]); }
    items.card.position.set(0, 4, 4.9); items.card.visible = true;
  })();
  const packs = [];
  const rangeG = new THREE.Group(); rangeG.visible = false; scene.add(rangeG);
  const rangeReady = (async () => {
    const list = await Promise.all([M.tin(), M.privacyTin(), M.lensBox()]);
    list.forEach((p, i) => {
      glowPrint(p, ['tin_lid_print', 'lb_front_print'], i === 2 ? .12 : .28);
      const h = new THREE.Group(); h.add(p); rangeG.add(h); packs.push({ h, p, size: p.userData.size });
    });
    layoutRange();
  })();
  contentsReady.catch(console.error); rangeReady.catch(console.error);

  function layoutRange() {
    const P = innerWidth <= 900 ? [[-104, 0, 0], [0, 0, 0], [104, 0, 0]] : [[-170, 0, 0], [0, 0, 0], [170, 0, 0]];
    packs.forEach((k, i) => k.h.position.set(...P[i]));
  }
  addEventListener('resize', layoutRange);

  /* ───────── timeline (s = scroll position in "screens") ───────── */
  const PI2 = Math.PI * 2;
  const T = {
    rigRot: track([[0, [.12, -.55, .05]], [1, [-.28, -.18, 0]], [1.95, [-.42, -.05, 0]], [3.6, [-.32, .05, 0]], [4.6, [-.3, .12, 0]], [5.7, [-.26, .4, 0]], [6.6, [-1.0, .9, .2]]]),
    rigPos: track([[5.7, [0, 0, 0]], [6.6, [0, -560, -220]]]),
    lift: track([[1.0, 0], [1.3, 12]]),
    ang: track([[1.25, 0], [1.95, 2.55]]),
    card: {
      p: track([[1.95, [0, 4, 4.9]], [2.35, [0, 20, 110]], [2.75, [128, 62, 40]], [5.7, [128, 62, 40]], [6.5, [520, 160, 120]]]),
      r: track([[1.95, [0, 0, 0]], [2.35, [.35, 0, 0]], [2.75, [.35, -.5, .08]], [5.7, [.3, -.7, .05]], [6.5, [.3, -1.6, .4]]]),
      s: track([[6.0, 1], [6.5, .001]]), show: 0,
    },
    glass: {
      p: track([[2.6, [0, 0, 2]], [3.0, [0, 22, 95]], [4.0, [0, 22, 95]], [4.55, [12, 8, 72]], [5.7, [12, 8, 72]], [6.5, [0, 0, 760]]]),
      r: track([[2.6, [0, 0, 0]], [3.0, [.4, 0, 0]], [3.45, [.4, PI2, 0]], [4.0, [.4, PI2, 0]], [4.55, [.3, PI2 - .25, .04]], [5.7, [.3, PI2 - .6, .04]]]),
      s: track([[2.58, .9], [2.7, 1], [6.1, 1], [6.5, .001]]), show: 2.58,
    },
    env: {
      p: track([[4.0, [0, 0, 2]], [4.5, [-150, 100, 20]], [5.7, [-150, 100, 20]], [6.5, [-540, 330, 0]]]),
      r: track([[4.0, [0, 0, Math.PI / 2]], [4.5, [.32, .35, -.1]], [5.7, [.3, .1, -.12]]]),
      s: track([[4.0, .9], [4.15, 1], [6.1, 1], [6.5, .001]]), show: 3.98,
    },
    pouch: {
      p: track([[4.1, [0, 0, 1.5]], [4.62, [155, -86, 15]], [5.7, [155, -86, 15]], [6.5, [540, -330, 0]]]),
      r: track([[4.1, [0, 0, 0]], [4.62, [.3, -.45, -.08]], [5.7, [.3, -.2, -.1]]]),
      s: track([[4.1, .7], [4.3, .82], [6.1, .82], [6.5, .001]]), show: 4.08,
    },
    kit: {
      p: track([[4.2, [0, 0, 1.5]], [4.72, [-140, -92, 30]], [5.7, [-140, -92, 30]], [6.5, [-540, -330, 0]]]),
      r: track([[4.2, [0, 0, Math.PI / 2]], [4.72, [.32, .45, .1]], [5.7, [.3, .72, .1]]]),
      s: track([[4.2, .9], [4.4, 1], [6.1, 1], [6.5, .001]]), show: 4.18,
    },
    rangeY: track([[5.9, -680], [7.0, 0]]),
    rangeSpin: track([[5.9, -2.6], [7.1, 0], [9, .35]]),
    // camera framing: [targetX, targetY, width, height, fx, fy]
    viewD: track([[0, [0, 0, 240, 290, .7, .5]], [1, [0, 0, 260, 300, .66, .5]], [1.95, [0, 70, 290, 430, .64, .5]], [2.75, [40, 55, 360, 420, .64, .5]],
      [3.0, [0, 40, 280, 340, .66, .5]], [4.0, [0, 40, 280, 340, .66, .5]], [4.75, [0, 45, 480, 470, .72, .5]], [5.7, [0, 45, 500, 490, .72, .5]],
      [6.6, [0, 0, 560, 420, .5, .5]], [10, [0, 0, 560, 420, .5, .5]]]),
    viewM: track([[0, [0, 0, 230, 270, .5, .2]], [1, [0, 0, 230, 280, .5, .36]], [1.95, [0, 70, 240, 420, .5, .33]], [2.75, [40, 55, 330, 400, .5, .33]],
      [3.0, [0, 40, 250, 300, .5, .34]], [4.0, [0, 40, 250, 300, .5, .34]], [4.75, [0, 45, 500, 470, .5, .33]], [5.7, [0, 45, 520, 480, .5, .33]],
      [6.6, [0, -10, 320, 400, .5, .5]], [10, [0, -10, 320, 400, .5, .5]]]),
  };

  /* ───────── scroll → s ───────── */
  const pin = unbox.querySelector('.pin');
  let s = 0, sSmooth = 0;
  window.__deityScrollFor = v => { const ph = pin.offsetHeight, u0 = unbox.offsetTop, u1 = u0 + unbox.offsetHeight - ph, r0 = range.offsetTop, r1 = r0 + range.offsetHeight - ph;
    return v <= 1 ? v * u0 : v <= 6 ? u0 + (v - 1) / 5 * (u1 - u0) : v <= 7 ? u1 + (v - 6) * (r0 - u1) : r0 + (v - 7) / 2 * (r1 - r0); };
  function measure() {
    const y = scrollY, ph = pin.offsetHeight;
    const u0 = unbox.offsetTop, u1 = u0 + unbox.offsetHeight - ph, r0 = range.offsetTop, r1 = r0 + range.offsetHeight - ph;
    if (y < u0) return y / u0;
    if (y < u1) return 1 + (y - u0) / (u1 - u0) * 5;
    if (y < r0) return 6 + (y - u1) / (r0 - u1);
    if (y < r1) return 7 + (y - r0) / (r1 - r0) * 2;
    return 9 + (y - r1) / ph;
  }

  /* ───────── HTML overlays ───────── */
  const steps = $$('.step').map(el => ({ el, a: +el.dataset.a, b: +el.dataset.b }));
  const rails = $$('.progress-rail b');
  const callouts = $$('.callout').map(el => ({ el, anchor: el.dataset.anchor.split(',').map(Number), left: el.classList.contains('l') }));
  const labels = $$('.range-label');
  const rangeTitle = $('.range-title');
  const mob = () => innerWidth <= 900;

  const v3 = new THREE.Vector3();
  function toScreen(obj, local) {
    v3.set(...local); obj.localToWorld(v3); v3.project(camera);
    return [(v3.x + 1) / 2 * S.size.x, (1 - v3.y) / 2 * S.size.y, v3.z];
  }

  let mx = 0, my = 0, tmx = 0, tmy = 0;
  addEventListener('pointermove', e => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  function frame(t) {
    const sv = sSmooth;
    mx += (tmx - mx) * .05; my += (tmy - my) * .05;

    // rig
    const rr = T.rigRot(sv), rp = T.rigPos(sv);
    const heroK = clamp(1 - sv); // mouse sway strongest in the hero
    rig.rotation.set(rr[0] + my * .08 * (.4 + heroK), rr[1] + mx * .22 * (.3 + heroK), rr[2]);
    rig.position.set(rp[0], rp[1] + Math.sin(t * 1.1) * 4 * (.3 + heroK), rp[2]);
    rig.visible = sv < 6.7;
    hinge.position.z = M.BASE_H + M.LID_H - .2 + T.lift(sv);
    hinge.rotation.x = T.ang(sv);
    lidGlow.forEach(m => m.emissiveIntensity = .26 + Math.sin(t * 1.6) * .08);

    // contents
    for (const k of ['card', 'glass', 'env', 'pouch', 'kit']) {
      const o = items[k]; if (!o) continue; const tr = T[k];
      const p = tr.p(sv), r = tr.r(sv), sc = tr.s(sv);
      const bob = sv > 2.75 && sv < 5.9 ? Math.sin(t * .9 + k.length) * 3 : 0;
      o.position.set(p[0], p[1] + bob, p[2]); o.rotation.set(...r); o.scale.setScalar(sc);
      o.visible = sv >= tr.show && sc > .01;
    }

    // range
    rangeG.visible = sv > 5.85 && packs.length > 0;
    rangeG.position.y = T.rangeY(sv);
    const spin = T.rangeSpin(sv);
    packs.forEach((k, i) => { k.h.rotation.set(-.06 + my * .05, spin * (i % 2 ? -1 : 1) + Math.sin(t * .6 + i * 2) * .22 + mx * .25, 0); k.h.position.z = Math.sin(t * .8 + i) * 6; });

    // camera
    const V = (mob() ? T.viewM : T.viewD)(sv);
    const [tx, ty, w, h, fx, fy] = V;
    const D = S.fit(w / (2 * Math.min(fx, 1 - fx)), h / (2 * Math.min(fy, 1 - fy)));
    const tn = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)), Hvis = 2 * D * tn, Wvis = Hvis * camera.aspect;
    const cx = tx - (fx - .5) * Wvis, cy = ty - (.5 - fy) * Hvis;
    camera.position.set(cx + mx * 14, cy - my * 10, D);
    camera.lookAt(cx, cy, 0);

    // glow follows the focus point
    if (S.glowMesh) {
      v3.set(tx, ty, 0).applyMatrix4(camera.matrixWorldInverse);
      const k = 3000 / -v3.z; S.glowMesh.position.set(v3.x * k, v3.y * k, -3000);
    }
    S.bloomPass.strength = .85 + clamp(1 - Math.abs(sv - 3.5) / .6) * .25;

    // step copy
    steps.forEach(({ el, a, b }, i) => {
      const fin = clamp((sv - a) / .22), fout = clamp((b - sv) / .22), o = Math.min(fin, fout);
      const y = (1 - fin) * 40 - (1 - fout) * 40;
      el.style.opacity = o; el.style.transform = mob() ? `translateY(${y}px)` : `translateY(calc(-50% + ${y}px))`;
      el.style.visibility = o > .01 ? 'visible' : 'hidden';
      if (rails[i]) rails[i].style.transform = `scaleY(${clamp((sv - a) / (b - a))})`;
    });

    // glass callouts
    const g = items.glass, co = clamp((sv - 3.42) / .1) * clamp((4.02 - sv) / .1);
    callouts.forEach(({ el, anchor, left }, i) => {
      if (!g || co <= 0) { el.style.opacity = 0; return; }
      const [x, y] = toScreen(g, anchor);
      const d = clamp((sv - 3.42 - i * .06) / .12);
      el.style.opacity = co * d;
      el.style.transform = `translate(${left ? `calc(${x}px - 100%)` : `${x}px`}, calc(${y}px - 50%)) translateX(${(left ? -1 : 1) * (1 - d) * 20}px)`;
    });

    // range labels + title
    const lo = clamp((sv - 6.75) / .35) * clamp((9.6 - sv) / .3);
    labels.forEach((el, i) => {
      const k = packs[i]; if (!k) return;
      const [x, y] = toScreen(k.h, [0, -k.size.y / 2 - 10, 0]);
      el.style.opacity = lo; el.style.transform = `translate(calc(${x}px - 50%), ${y + (1 - lo) * 20}px)`;
      el.style.pointerEvents = lo > .5 ? 'auto' : 'none';
    });
    if (rangeTitle) { rangeTitle.style.opacity = lo; rangeTitle.style.transform = `translateY(${(1 - lo) * 24}px)`; }
  }

  // render only while the 3D chapters are on screen
  let active = true;
  const io = new IntersectionObserver(es => { es.forEach(e => e.target._vis = e.isIntersecting); active = [hero, unbox, range].some(el => el._vis); stageEl.style.opacity = active ? 1 : 0; }, { rootMargin: '0px' });
  [hero, unbox, range].forEach(el => io.observe(el));

  function loop() {
    requestAnimationFrame(loop);
    s = measure();
    sSmooth += (s - sSmooth) * (Math.abs(s - sSmooth) > 3 ? 1 : .12);
    if (!active || document.hidden) return;
    S.render(frame);
  }
  sSmooth = s = measure();
  S.render(frame);
  requestAnimationFrame(done);
  loop();
}
