// Home: one persistent tin glides through the story (hero → tin → open → glass → contents),
// then the range appears as a slow orbit you can drag (HD+ · Privacy · Lens Shield).
import * as THREE from 'three';
import { createStage, glowPrint, track, clamp, isMobile, hasWebGL, reduced } from './stage.js';
import * as M from './models.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stageEl = $('#stage'), loader = $('.loader'), bar = $('.loader-bar i'), pct = $('.loader-pct');
const hero = $('.hero'), story = $('#story'), pin = story.querySelector('.pin');
const STORY_END = +story.dataset.end;
const done = () => { loader?.classList.add('done'); document.body.classList.add('ready'); };
setTimeout(done, 9000); // never trap anyone behind the loader
const progress = k => { const v = Math.round(clamp(k) * 100); if (bar) bar.style.width = v + '%'; if (pct) pct.textContent = v + '%'; };

/* ───────── scroll → s (screens): hero 0–1, story 1–STORY_END ───────── */
const yFor = v => v <= 1 ? v * story.offsetTop : story.offsetTop + (v - 1) * pin.offsetHeight;
function measure() {
  const y = scrollY, top = story.offsetTop;
  return y < top ? y / top : 1 + (y - top) / pin.offsetHeight;
}
window.__deityScrollFor = yFor;

/* ───────── HTML scenes (work with or without WebGL) ───────── */
const scenes = $$('.scene').map((el, i, all) => ({ el, a: +el.dataset.a, b: i === all.length - 1 ? 1e9 : +el.dataset.b }));
const index = $$('.chapter-index a');
index.forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: yFor(+a.dataset.s), behavior: 'smooth' }); }));
const mob = () => innerWidth <= 900;
function overlays(sv) {
  scenes.forEach(({ el, a, b }) => {
    const fin = clamp((sv - a) / .2), fout = clamp((b - sv) / .2), o = Math.min(fin, fout);
    el.style.opacity = o;
    el.style.transform = `translateY(${((1 - fin) - (1 - fout)) * 30}px)`;
    el.style.visibility = o > .01 ? 'visible' : 'hidden';
    el.classList.toggle('on', o > .6);
  });
  const ci = scenes.findIndex(({ a, b }, i) => sv >= Math.max(a, 1) - .01 && sv < (i === scenes.length - 1 ? STORY_END + .5 : b));
  index.forEach((a, i) => a.classList.toggle('on', i === ci));
  index[0]?.parentElement.style.setProperty('opacity', sv > .85 && sv < STORY_END + .4 ? 1 : 0);
}

if (!hasWebGL()) {
  document.body.classList.add('no-webgl'); done();
  addEventListener('scroll', () => overlays(measure()), { passive: true }); overlays(measure());
} else {
  try { await main(); } catch (e) { console.error(e); done(); addEventListener('scroll', () => overlays(measure()), { passive: true }); }
}

async function main() {
  const S = createStage(stageEl, { bloom: .55, embers: isMobile ? 50 : 90, glowK: .85 });
  const { scene, camera } = S;
  let loaded = 0; const total = 20;
  THREE.DefaultLoadingManager.onProgress = () => { loaded++; progress(loaded / total * .95); };

  /* ───────── giant DEITY wordmark (brand letterforms) behind the tin ───────── */
  const wmTex = await new THREE.TextureLoader().loadAsync(new URL('../img/deity-wordmark-outline.svg', import.meta.url).href);
  wmTex.colorSpace = THREE.SRGBColorSpace; wmTex.anisotropy = 8;
  const WM_ASPECT = 106 / 598;
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(1, WM_ASPECT), new THREE.MeshBasicMaterial({ map: wmTex, transparent: true, depthWrite: false, toneMapped: false, opacity: 1 }));
  wm.renderOrder = -5; scene.add(wm);

  /* ───────── the HD+ tin as base + hinged lid ───────── */
  const [tinTop, htinBack] = await Promise.all([M.load('tin_top'), M.load('htin_back')]);
  const rig = new THREE.Group(); scene.add(rig);
  const inner = new THREE.Group(); inner.position.z = -6.4; rig.add(inner);
  const base = await M.tinBase({ back: htinBack, embossed: true }); inner.add(base);
  const hinge = new THREE.Group(); hinge.position.set(0, M.TH / 2, M.BASE_H + M.LID_H - .2); inner.add(hinge);
  const lidP = new THREE.Group(); lidP.position.set(0, -M.TH / 2, 0); hinge.add(lidP);
  const lid = await M.tinLid({ top: tinTop }); lid.rotation.x = Math.PI; lidP.add(lid);
  const lidGlow = glowPrint(lid, ['tin_lid_print'], .2);
  const pad = M.cardPad(); pad.position.set(0, 4, .55); base.add(pad);
  progress(1);

  /* ───────── contents + range load in the background ───────── */
  const items = {};
  (async () => {
    const [card, glass, env, pouch, kit] = await Promise.all([M.card(), M.glass(), M.envelope(), M.hdPouch(), M.kit()]);
    glowPrint(card, ['card_print'], .16);
    Object.assign(items, { card, glass, env, pouch, kit });
    for (const k in items) { items[k].visible = false; inner.add(items[k]); }
  })().catch(console.error);
  const packs = [];
  const ring = new THREE.Group(); ring.visible = false; scene.add(ring);
  (async () => {
    const list = await Promise.all([M.tin(), M.privacyTin(), M.lensBox()]);
    list.forEach((p, i) => {
      glowPrint(p, ['tin_lid_print', 'lb_front_print'], i === 2 ? .1 : .2);
      const h = new THREE.Group(); h.add(p); ring.add(h); packs.push({ h, p, size: p.userData.size });
    });
  })().catch(console.error);

  /* ───────── timeline ───────── */
  const PI2 = Math.PI * 2, THIRD = PI2 / 3;
  const T = {
    rigRot: track([[0, [.06, -.5, .03]], [1, [-.1, -.32, 0]], [1.5, [-.16, -.48, 0]], [2.0, [-.36, -.12, 0]], [2.9, [-.44, -.04, 0]], [3.3, [-.34, .04, 0]], [4.4, [-.3, .1, 0]], [5.35, [-.26, .38, 0]], [6.1, [-1.0, .9, .2]]]),
    rigPos: track([[5.35, [0, 0, 0]], [6.1, [0, -560, -220]]]),
    lift: track([[2.0, 0], [2.25, 12]]),
    ang: track([[2.2, 0], [2.85, 2.55]]),
    card: {
      p: track([[2.45, [0, 4, 4.9]], [2.8, [0, 20, 110]], [3.0, [0, 20, 110]], [3.3, [150, 100, -40]], [4.4, [150, 100, -40]], [4.85, [128, 62, 40]], [5.35, [128, 62, 40]], [6.0, [520, 160, 120]]]),
      r: track([[2.45, [0, 0, 0]], [2.8, [.35, 0, 0]], [3.0, [.35, 0, 0]], [3.3, [.35, -.55, .08]], [5.35, [.3, -.7, .05]], [6.0, [.3, -1.6, .4]]]),
      s: track([[3.0, 1], [3.25, .001], [4.45, .001], [4.8, 1], [5.6, 1], [6.0, .001]]), show: 0,
    },
    glass: {
      p: track([[3.0, [0, 0, 2]], [3.3, [0, 22, 50]], [4.4, [0, 22, 50]], [4.85, [12, 8, 72]], [5.35, [12, 8, 72]], [6.0, [0, 0, 760]]]),
      r: track([[3.0, [0, 0, 0]], [3.3, [.4, 0, 0]], [3.85, [.4, PI2, 0]], [4.4, [.4, PI2, 0]], [4.85, [.3, PI2 - .25, .04]], [5.35, [.3, PI2 - .6, .04]]]),
      s: track([[2.98, .9], [3.1, 1], [5.6, 1], [6.0, .001]]), show: 2.98,
    },
    env: {
      p: track([[4.4, [0, 0, 2]], [4.85, [-150, 100, 20]], [5.35, [-150, 100, 20]], [6.0, [-540, 330, 0]]]),
      r: track([[4.4, [0, 0, Math.PI / 2]], [4.85, [.32, .35, -.1]], [5.35, [.3, .1, -.12]]]),
      s: track([[4.4, .9], [4.55, 1], [5.6, 1], [6.0, .001]]), show: 4.38,
    },
    pouch: {
      p: track([[4.5, [0, 0, 1.5]], [4.95, [155, -86, 15]], [5.35, [155, -86, 15]], [6.0, [540, -330, 0]]]),
      r: track([[4.5, [0, 0, 0]], [4.95, [.3, -.45, -.08]], [5.35, [.3, -.2, -.1]]]),
      s: track([[4.5, .7], [4.7, .82], [5.6, .82], [6.0, .001]]), show: 4.48,
    },
    kit: {
      p: track([[4.6, [0, 0, 1.5]], [5.05, [-140, -92, 30]], [5.35, [-140, -92, 30]], [6.0, [-540, -330, 0]]]),
      r: track([[4.6, [0, 0, Math.PI / 2]], [5.05, [.32, .45, .1]], [5.35, [.3, .72, .1]]]),
      s: track([[4.6, .9], [4.8, 1], [5.6, 1], [6.0, .001]]), show: 4.58,
    },
    ringY: track([[5.55, -700], [6.35, 0]]),
    ringA: track([[5.55, -2.4], [6.4, 0], [STORY_END, -THIRD]]),
    // camera framing [targetX, targetY, width, height, fx, fy]
    viewD: track([[0, [0, 0, 300, 430, .5, .44]], [1, [0, 0, 260, 330, .68, .47]], [2.0, [0, 30, 280, 380, .68, .47]], [2.8, [0, 60, 300, 450, .66, .47]],
      [3.05, [0, 60, 300, 450, .66, .47]], [3.3, [0, 25, 300, 430, .5, .56]], [4.4, [0, 25, 300, 430, .5, .56]], [4.85, [0, 45, 500, 480, .68, .5]], [5.35, [0, 45, 500, 480, .68, .5]],
      [6.1, [0, 0, 560, 400, .5, .55]], [99, [0, 0, 560, 400, .5, .55]]]),
    viewM: track([[0, [0, 0, 240, 420, .5, .34]], [1, [0, 0, 220, 300, .5, .3]], [2.0, [0, 30, 240, 340, .5, .3]], [2.8, [0, 60, 280, 400, .5, .3]],
      [3.05, [0, 60, 280, 400, .5, .3]], [3.3, [0, 25, 240, 360, .5, .47]], [4.4, [0, 25, 240, 360, .5, .47]], [4.85, [0, 45, 500, 470, .5, .26]], [5.35, [0, 45, 500, 470, .5, .26]],
      [6.1, [0, 0, 330, 420, .5, .52]], [99, [0, 0, 330, 420, .5, .52]]]),
  };

  /* ───────── range orbit: drag or tap a side to turn; snaps to a product ───────── */
  const dz = $('.drag-zone');
  const labels = $$('.range-label');
  let drag = 0, dragT = 0, dragging = false, px0 = 0, moved = 0;
  const ringAngle = i => T.ringA(sSmooth) + drag + i * THIRD;
  const frontIndex = () => { let best = -1, bc = -2; packs.forEach((_, i) => { const c = Math.cos(ringAngle(i)); if (c > bc) { bc = c; best = i; } }); return best; };
  const snap = () => { const b = T.ringA(sSmooth); dragT = Math.round((b + dragT) / THIRD) * THIRD - b; };
  dz?.addEventListener('pointerdown', e => { dragging = true; px0 = e.clientX; moved = 0; try { dz.setPointerCapture(e.pointerId); } catch {} });
  dz?.addEventListener('pointermove', e => { if (!dragging) return; const dx = e.clientX - px0; px0 = e.clientX; moved += Math.abs(dx); drag += dx * .007; dragT = drag; });
  const release = e => {
    if (!dragging) return; dragging = false;
    if (moved < 6) {
      const r = e.clientX / innerWidth;
      if (r < .38) dragT += THIRD; else if (r > .62) dragT -= THIRD;
      else { const f = frontIndex(); if (f >= 0) { labels[f]?.click(); return; } }
    }
    snap();
  };
  dz?.addEventListener('pointerup', release); dz?.addEventListener('pointercancel', release);

  const v3 = new THREE.Vector3();
  function toScreen(obj, local) {
    v3.set(...local); obj.localToWorld(v3); v3.project(camera);
    return [(v3.x + 1) / 2 * S.size.x, (1 - v3.y) / 2 * S.size.y];
  }

  let mx = 0, my = 0, tmx = 0, tmy = 0;
  if (!reduced) addEventListener('pointermove', e => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const tn = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  let s = 0, sSmooth = 0;
  function frame(t) {
    const sv = sSmooth;
    mx += (tmx - mx) * .04; my += (tmy - my) * .04;
    overlays(sv);

    // tin
    const rr = T.rigRot(sv), rp = T.rigPos(sv), heroK = clamp(1 - sv);
    rig.rotation.set(rr[0] + my * .05 * (.4 + heroK), rr[1] + mx * .14 * (.3 + heroK), rr[2]);
    rig.position.set(rp[0], rp[1] + Math.sin(t * .9) * 2.5, rp[2]);
    rig.visible = sv < 6.2;
    hinge.position.z = M.BASE_H + M.LID_H - .2 + T.lift(sv);
    hinge.rotation.x = T.ang(sv);
    lidGlow.forEach(m => m.emissiveIntensity = .18 + Math.sin(t * 1.2) * .05);

    for (const k of ['card', 'glass', 'env', 'pouch', 'kit']) {
      const o = items[k]; if (!o) continue; const tr = T[k];
      const p = tr.p(sv), r = tr.r(sv), sc = tr.s(sv);
      const bob = sv > 3.3 && sv < 5.6 ? Math.sin(t * .8 + k.length) * 2 : 0;
      o.position.set(p[0], p[1] + bob, p[2]); o.rotation.set(...r); o.scale.setScalar(sc);
      o.visible = sv >= tr.show && sc > .01;
    }

    // range orbit
    drag += (dragT - drag) * (dragging ? 1 : .08);
    const R = mob() ? 130 : 200;
    ring.visible = sv > 5.5 && packs.length > 0;
    ring.position.y = T.ringY(sv);
    packs.forEach((k, i) => {
      const a = ringAngle(i);
      k.h.position.set(Math.sin(a) * R, Math.sin(t * .7 + i * 2) * 4, (Math.cos(a) - 1) * R);
      k.h.rotation.set(-.05 + my * .04, a * .35 + Math.sin(t * .5 + i * 2) * .14 + mx * .12, 0);
    });

    // camera
    const [tx, ty, w, h, fx, fy] = (mob() ? T.viewM : T.viewD)(sv);
    const D = S.fit(w / (2 * Math.min(fx, 1 - fx)), h / (2 * Math.min(fy, 1 - fy)));
    const Hvis = 2 * D * tn(), Wvis = Hvis * camera.aspect;
    const cx = tx - (fx - .5) * Wvis, cy = ty - (.5 - fy) * Hvis;
    camera.position.set(cx + mx * 10, cy - my * 7, D);
    camera.lookAt(cx, cy, 0);

    // wordmark: fills the width behind the tin, fades out as the story begins
    const wo = clamp(1 - sv / .55);
    wm.visible = wo > 0;
    if (wm.visible) {
      const z = -260, dd = D - z, Hd = 2 * dd * tn(), Wd = Hd * camera.aspect;
      const ww = Wd * (mob() ? .92 : .86) * (1 + sv * .12);
      wm.scale.set(ww, ww, 1);
      wm.position.set(cx, cy + (.5 - (mob() ? .155 : .42)) * Hd, z);
      wm.material.opacity = wo;
    }

    if (S.glowMesh) {
      v3.set(tx, ty, 0).applyMatrix4(camera.matrixWorldInverse);
      const k = 3000 / -v3.z; S.glowMesh.position.set(v3.x * k, v3.y * k, -3000);
    }

    // range labels: only the product at the front is labelled
    const lo = clamp((sv - 6.2) / .3) * clamp((STORY_END + .3 - sv) / .25);
    labels.forEach((el, i) => {
      const k = packs[i]; if (!k) return;
      const [x, y] = toScreen(k.h, [0, -k.size.y / 2 - 12, 0]);
      const o = lo * clamp((Math.cos(ringAngle(i)) - .55) / .4);
      el.style.opacity = o; el.style.transform = `translate(calc(${x}px - 50%), ${y + (1 - o) * 14}px)`;
      el.style.pointerEvents = o > .6 ? 'auto' : 'none';
    });
  }

  // render only while the hero/story are on screen
  let active = true;
  const io = new IntersectionObserver(es => { es.forEach(e => e.target._vis = e.isIntersecting); active = [hero, story].some(el => el._vis); stageEl.style.opacity = active ? 1 : 0; $('.range-labels').style.visibility = active ? '' : 'hidden'; });
  [hero, story].forEach(el => io.observe(el));

  function loop() {
    requestAnimationFrame(loop);
    s = measure();
    sSmooth += (s - sSmooth) * (Math.abs(s - sSmooth) > 3 ? 1 : .1);
    if (!active || document.hidden) { overlays(sSmooth); return; }
    S.render(frame);
  }
  sSmooth = s = measure();
  S.render(frame);
  requestAnimationFrame(done);
  loop();
}
