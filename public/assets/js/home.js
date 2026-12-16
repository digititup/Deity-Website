// Home: immersive flight. The three packs burst in for the hero, then the camera flies through a field of
// tempered-glass sheets and light streaks to each product in turn, ending with all three lined up.
import * as THREE from 'three';
import { createStage, glowPrint, track, clamp, isMobile, hasWebGL, reduced } from './stage.js';
import * as M from './models.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const stageEl = $('#stage'), loader = $('.loader'), bar = $('.loader-bar i'), pct = $('.loader-pct');
const hero = $('.hero'), flight = $('#flight'), pin = flight.querySelector('.pin');
const END = +flight.dataset.end;
let introT0 = null;
const done = () => { if (introT0 === null) introT0 = performance.now(); progress(1); loader?.classList.add('done'); document.body.classList.add('ready'); };
setTimeout(done, 9000);
const progress = k => { const v = Math.round(clamp(k) * 100); if (bar) bar.style.width = v + '%'; if (pct) pct.textContent = v + '%'; };

const yFor = v => v <= 1 ? v * flight.offsetTop : flight.offsetTop + (v - 1) * pin.offsetHeight;
const measure = () => { const y = scrollY, top = flight.offsetTop; return y < top ? y / top : 1 + (y - top) / pin.offsetHeight; };
window.__deityScrollFor = yFor;

const scenes = $$('.scene').map((el, i, all) => ({ el, a: +el.dataset.a, b: i === all.length - 1 ? 1e9 : +el.dataset.b }));
const index = $$('.chapter-index a');
index.forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: yFor(+a.dataset.s), behavior: 'smooth' }); }));
$$('[data-go]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: yFor(+a.dataset.go), behavior: 'smooth' }); }));
const mob = () => innerWidth <= 900;
function overlays(sv) {
  scenes.forEach(({ el, a, b }) => {
    const fin = clamp((sv - a) / .22), fout = clamp((b - sv) / .22), o = Math.min(fin, fout);
    el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden';
    el.style.transform = `translateY(${((1 - fin) - (1 - fout)) * 34}px)`;
    el.classList.toggle('on', o > .6);
  });
  const ci = scenes.findIndex(({ a, b }) => sv >= a && sv < b);
  index.forEach((a, i) => a.classList.toggle('on', i === ci));
  index[0]?.parentElement.style.setProperty('opacity', sv > .85 && sv < END + .3 ? 1 : 0);
}

if (!hasWebGL()) { document.body.classList.add('no-webgl'); done(); addEventListener('scroll', () => overlays(measure()), { passive: true }); overlays(measure()); }
else { try { await main(); } catch (e) { console.error(e); done(); addEventListener('scroll', () => overlays(measure()), { passive: true }); } }

async function main() {
  const S = createStage(stageEl, { bloom: .55, embers: isMobile ? false : 50, glowK: .9 });
  const { scene, camera } = S;
  camera.far = 12000; camera.updateProjectionMatrix();
  let loaded = 0;
  THREE.DefaultLoadingManager.onProgress = () => { loaded++; progress(loaded / 14 * .95); };
  const tn = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));

  /* ───────── packs ───────── */
  const list = await Promise.all([M.tin(), M.privacyTin(), M.lensBox()]);
  const packs = list.map((p, i) => { glowPrint(p, ['tin_lid_print', 'lb_front_print'], [.24, .14, .12][i]); const h = new THREE.Group(); h.add(p); scene.add(h); return h; });
  progress(1);

  /* ───────── giant DEITY wordmark behind the hero ───────── */
  const wmTex = await new THREE.TextureLoader().loadAsync(new URL('../img/deity-wordmark-outline.svg', import.meta.url).href);
  wmTex.colorSpace = THREE.SRGBColorSpace; wmTex.anisotropy = 8;
  const wm = new THREE.Mesh(new THREE.PlaneGeometry(1, 106 / 598), new THREE.MeshBasicMaterial({ map: wmTex, transparent: true, depthWrite: false, toneMapped: false }));
  wm.renderOrder = -5; scene.add(wm);

  /* ───────── shockwave ring for the hero landing ───────── */
  const rc = document.createElement('canvas'); rc.width = rc.height = 512; { const x = rc.getContext('2d'), g = x.createRadialGradient(256, 256, 180, 256, 256, 256);
    g.addColorStop(0, 'rgba(255,200,60,0)'); g.addColorStop(.7, 'rgba(255,214,110,.9)'); g.addColorStop(1, 'rgba(255,200,60,0)'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); }
  const shock = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rc), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
  shock.position.set(0, 0, -150); scene.add(shock);

  /* ───────── field of tempered-glass sheets ───────── */
  const NS = isMobile ? 10 : 20;
  const sheetGeo = new THREE.ExtrudeGeometry(M.roundRect(52, 106, 7), { depth: .8, bevelEnabled: true, bevelThickness: .3, bevelSize: .3, bevelSegments: 2, curveSegments: 10 });
  sheetGeo.center();
  const sheetMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: .1, roughness: .04, transparent: true, opacity: .1, clearcoat: .4, envMapIntensity: .7, side: THREE.DoubleSide, depthWrite: false });
  const sheets = new THREE.InstancedMesh(sheetGeo, sheetMat, NS); scene.add(sheets);
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const SD = Array.from({ length: NS }, (_, i) => {
    const z = 300 - (i / NS) * 7200 - rnd() * 120, a = rnd() * Math.PI * 2, r = 270 + rnd() * 560; // keep the flight corridor clear
    return { p: new THREE.Vector3(Math.cos(a) * r * 1.3, Math.sin(a) * r * .8, z), r: new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6), w: new THREE.Vector3((rnd() - .5) * .5, (rnd() - .5) * .5, (rnd() - .5) * .3), s: .7 + rnd() * 1.6 };
  });
  const dm = new THREE.Object3D();

  /* ───────── light streaks (stretch with flight speed) ───────── */
  const NL = isMobile ? 50 : 110;
  const lpos = new Float32Array(NL * 6), lcol = new Float32Array(NL * 6);
  const LD = Array.from({ length: NL }, () => { const a = rnd() * Math.PI * 2, r = 140 + rnd() * 900; return { x: Math.cos(a) * r * 1.4, y: Math.sin(a) * r * .9, z: rnd() * 3600, b: .35 + rnd() * .65 }; });
  for (let i = 0; i < NL; i++) { const b = LD[i].b; lcol.set([1 * b, .78 * b, .3 * b, 0, 0, 0], i * 6); }
  const lgeo = new THREE.BufferGeometry();
  lgeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3)); lgeo.setAttribute('color', new THREE.BufferAttribute(lcol, 3));
  const lines = new THREE.LineSegments(lgeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  lines.frustumCulled = false; if (!isMobile) scene.add(lines);

  /* ───────── flight plan (s = screens of scroll: hero 0–1, flight 1–END) ───────── */
  const ST = [[70, -20, -1500], [-70, 30, -3000], [50, -10, -4500]];
  const FZ = -6000, FIN = [[-150, 0, FZ], [0, 6, FZ + 40], [150, 0, FZ]];
  const HERO = [[-128, 6, -40], [0, 22, 40], [132, 4, -30]];
  const HERO_M = [[-74, 14, -60], [0, 0, 40], [74, 14, -50]];
  const buildPaths = () => { const H = mob() ? HERO_M : HERO; return [
    track([[0, H[0]], [1.25, ST[0]], [4.4, ST[0]], [4.82, FIN[0]]]),
    track([[0, H[1]], [2.4, ST[1]], [4.4, ST[1]], [4.86, FIN[1]]]),
    track([[0, H[2]], [3.55, ST[2]], [4.45, ST[2]], [4.82, FIN[2]]]),
  ]; };
  let PP = buildPaths(), lastMob = mob();
  const holdAt = [[1.25, 2.15], [2.4, 3.3], [3.55, 4.45]];
  const heroRot = [[.08, .55, -.06], [0, -.12, 0], [.04, -.6, .07]];
  // camera target [x, y, z, w, h]
  const cam = track([[0, [0, 0, 0, 560, 400]], [.25, [0, 0, -40, 540, 380]], [1.25, [...ST[0], 250, 300]], [2.15, [...ST[0], 250, 300]], [2.4, [...ST[1], 250, 300]], [3.3, [...ST[1], 250, 300]],
    [3.55, [...ST[2], 230, 270]], [4.45, [...ST[2], 230, 270]], [4.85, [0, 0, FZ, 520, 330]], [99, [0, 0, FZ, 520, 330]]]);
  const bank = track([[0, 0], [.7, .05], [1.25, 0], [1.8, 0], [2.1, -.07], [2.4, 0], [3.2, .06], [3.55, 0], [4.5, -.04], [4.85, 0]]);
  const fxT = track([[.35, .5], [.9, .66], [4.5, .66], [4.8, .5]]), fyT = track([[0, .4], [.35, .4], [.9, .5], [4.5, .5], [4.8, .4]]);
  const glowY = track([[0, -10], [.6, 0]]); // keep the glow core hidden behind the centre pack: an exposed core blooms over the packs
  const fyM = track([[0, .37], [.35, .37], [.9, .34], [4.5, .34], [4.8, .38]]);

  let mx = 0, my = 0, tmx = 0, tmy = 0;
  if (!reduced) addEventListener('pointermove', e => { tmx = e.clientX / innerWidth * 2 - 1; tmy = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  const easeOut = k => 1 - Math.pow(1 - clamp(k), 4);
  let s = measure(), sm = s, lastCZ = null, speed = 0, flow = 0, lastT = 0;
  const v3 = new THREE.Vector3();
  function frame(t) {
    const sv = sm, now = performance.now(), dt = Math.min(.05, t - lastT); lastT = t;
    if (mob() !== lastMob) { lastMob = mob(); PP = buildPaths(); }
    mx += (tmx - mx) * .04; my += (tmy - my) * .04;
    overlays(sv);

    // intro: packs fly in from deep space; a shockwave when they land
    const it = introT0 === null ? 0 : (now - introT0) / 1000;
    const land = easeOut((it - .15) / 1.9);
    packs.forEach((h, i) => {
      const p = PP[i](sv), [a, b] = holdAt[i];
      const atStation = clamp((sv - a + .25) / .25) * clamp((b + .2 - sv) / .25);
      const tumble = (1 - atStation) * Math.max(0, sv - .15) * 1.6 * (i % 2 ? -1 : 1);
      const hr = heroRot[i], heroK = clamp(1 - sv / .6);
      const rx = hr[0] * heroK - .05 + my * .06 + Math.sin(t * .7 + i) * .04;
      const ry = hr[1] * heroK + tumble + atStation * ((sv - a) * 1.3 - .4) + mx * .2 + Math.sin(t * .5 + i * 2) * .12;
      // line-up: settle into a gentle fan facing the viewer
      const finK = clamp((sv - 4.42) / .42), fanRy = [.36, 0, -.36][i] + mx * .14 + Math.sin(t * .5 + i * 2) * .06;
      h.position.set(p[0], p[1] + Math.sin(t * .9 + i * 1.7) * 4, p[2] - (1 - land) * (2600 + i * 500));
      h.rotation.set((rx + (1 - land) * 2.5) * (1 - finK) + (my * .05 - .04) * finK, (ry + (1 - land) * (i - 1) * 4) * (1 - finK) + fanRy * finK, hr[2] * heroK + (1 - land) * (i - 1));
    });
    const sk = clamp((it - 1.75) / 1.1);
    shock.material.opacity = sk > 0 && sk < 1 ? (1 - sk) * .9 : 0;
    shock.scale.setScalar(40 + easeOut(sk) * 1100);

    // camera
    const [tx, ty, tz, w, h] = cam(sv);
    const fx = mob() ? .5 : fxT(sv), fy = mob() ? fyM(sv) : fyT(sv);
    // phones: frame the hero tighter so the three packs fill the screen, then ease back out for the flight
    const hz = clamp(sv / .5), wM = w * (.56 + .29 * hz), hM = h * (.7 + .3 * hz);
    const D = S.fit((mob() ? wM : w) / (2 * Math.min(fx, 1 - fx)), (mob() ? hM : h) / (2 * Math.min(fy, 1 - fy)));
    const Hv = 2 * D * tn(), Wv = Hv * camera.aspect;
    const cx = tx - (fx - .5) * Wv, cy = ty - (.5 - fy) * Hv, cz = tz + D + (1 - land) * 380;
    camera.position.set(cx + mx * 16, cy - my * 10, cz);
    camera.lookAt(cx + mx * 4, cy - my * 3, tz);
    camera.rotateZ(bank(sv) + (1 - land) * .08);
    if (lastCZ !== null && dt > 0) speed += (Math.abs(cz - lastCZ) / dt / 60 - speed) * .2;
    lastCZ = cz;
    camera.fov = 30 + Math.min(4, speed * .1) + (1 - land) * 18; camera.updateProjectionMatrix();

    // wordmark behind the hero
    const wo = clamp(1 - sv / .5) * easeOut((it - 1.1) / 1.4);
    wm.visible = wo > .001;
    if (wm.visible) {
      const z = -300, dd = cz - z, Hd = 2 * dd * tn(), ww = Hd * camera.aspect * (mob() ? .94 : .86);
      wm.scale.set(ww, ww, 1); wm.position.set(cx, cy + (.5 - (mob() ? .15 : .44)) * Hd, z); wm.material.opacity = wo;
    }

    // glass sheets drift and tumble
    const grow = introT0 === null ? 0 : 1;
    for (let i = 0; i < NS; i++) {
      const d = SD[i];
      dm.position.copy(d.p); dm.position.y += Math.sin(t * .4 + i) * 10;
      dm.rotation.set(d.r.x + t * d.w.x * .25, d.r.y + t * d.w.y * .25, d.r.z + t * d.w.z * .25);
      dm.scale.setScalar(d.s * grow * easeOut((it - .3 - (i % 12) * .04) / 1.2));
      dm.updateMatrix(); sheets.setMatrixAt(i, dm.matrix);
    }
    sheets.instanceMatrix.needsUpdate = true;

    // streaks drift toward the camera, longer when flying
    flow += dt * (60 + speed * 40);
    const len = 4 + speed * 6;
    for (let i = 0; i < NL; i++) {
      const d = LD[i], z = ((d.z + flow) % 3600 + 3600) % 3600, wz = cz - 3500 + z;
      lpos[i * 6] = lpos[i * 6 + 3] = d.x + cx * .5;
      lpos[i * 6 + 1] = lpos[i * 6 + 4] = d.y + cy * .5;
      lpos[i * 6 + 2] = wz; lpos[i * 6 + 5] = wz - len;
    }
    lgeo.attributes.position.needsUpdate = true;
    lines.material.opacity = Math.min(.35, speed * .012) * land; // streaks only while flying

    if (S.emberPts) S.emberPts.position.set(cx, cy, cz - 900);
    if (S.glowMesh) { v3.set(tx, ty - glowY(sv), tz).applyMatrix4(camera.matrixWorldInverse); const k = 3000 / -v3.z; S.glowMesh.position.set(v3.x * k, v3.y * k, -3000); }
    S.bloomPass.strength = .55 + (sk > 0 && sk < 1 ? (1 - sk) * .4 : 0);
  }

  let active = true;
  const io = new IntersectionObserver(es => { es.forEach(e => e.target._vis = e.isIntersecting); active = [hero, flight].some(el => el._vis); stageEl.style.opacity = active ? 1 : 0; });
  [hero, flight].forEach(el => io.observe(el));
  function loop() {
    requestAnimationFrame(loop);
    s = measure(); sm += (s - sm) * (Math.abs(s - sm) > 3 ? 1 : .16);
    if (!active || document.hidden) { overlays(sm); return; }
    S.render(frame);
  }
  sm = s = measure();
  S.render(frame);
  requestAnimationFrame(done);
  loop();
}
