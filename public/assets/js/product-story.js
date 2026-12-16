// Product page story: scroll-driven unboxing of this product, flowing straight into installing it on a phone.
// HD+ / Privacy: tin → lid → card → envelope → pouch + kit → glass → wipe → dust → peel → lay → press → peel → (tilt)
// Lens Shield: box → drawer → tray → clean lenses → lift rings → press into place → done
import * as THREE from 'three';
import { createStage, glowPrint, track, clamp, isMobile, hasWebGL } from './stage.js';
import * as M from './models.js';
import { phone, wipe, cloth, sticker, drawer } from './phone.js';

const root = document.querySelector('.pstory');
if (root) init().catch(e => console.error(e));

async function init() {
  const slug = root.dataset.product, END = +root.dataset.end;
  const pin = root.querySelector('.pin'), stageEl = root.querySelector('.pstory-stage');
  const steps = [...root.querySelectorAll('.pstep')].map((el, i, a) => ({ el, a: +el.dataset.a, b: i === a.length - 1 ? 1e9 : +el.dataset.b }));
  const bar = root.querySelector('.pstory-bar i'), chap = [...root.querySelectorAll('.pstory-chap span')];
  const installAt = +root.dataset.install;
  const mob = () => innerWidth <= 900;
  const measure = () => clamp(-root.getBoundingClientRect().top / pin.offsetHeight, 0, END + .6);

  function overlays(sv) {
    steps.forEach(({ el, a, b }) => {
      const fin = clamp((sv - a) / .15), fout = clamp((b - sv) / .15), o = a <= 0 ? fout : Math.min(fin, fout);
      el.style.opacity = o; el.style.visibility = o > .01 ? 'visible' : 'hidden';
      el.style.transform = `translateY(${((1 - (a <= 0 ? 1 : fin)) - (1 - fout)) * 24}px)`;
    });
    if (bar) bar.style.transform = `scaleX(${clamp(sv / END)})`;
    chap.forEach((c, i) => c.classList.toggle('on', i === (sv >= installAt ? 1 : 0)));
  }
  if (!hasWebGL()) { addEventListener('scroll', () => overlays(measure()), { passive: true }); overlays(0); return; }

  const S = createStage(stageEl, { bloom: .5, embers: isMobile ? false : 24, glowK: .75 });
  const { scene, camera } = S;
  const rig = new THREE.Group(); scene.add(rig);
  const inner = new THREE.Group(); rig.add(inner);
  const _p1 = new THREE.Vector3(), _p2 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _s = new THREE.Vector3();
  // place obj (a direct child of the scene) at anchor a, blended toward anchor b by w
  function follow(obj, a, b, w) {
    a.updateWorldMatrix(true, false); a.matrixWorld.decompose(_p1, _q1, _s);
    if (b && w > 0) { b.updateWorldMatrix(true, false); b.matrixWorld.decompose(_p2, _q2, _s); _p1.lerp(_p2, w); _q1.slerp(_q2, w); }
    obj.position.copy(_p1); obj.quaternion.copy(_q1);
  }
  const set = (o, p, r) => { if (p) o.position.set(...p); if (r) o.rotation.set(...r); };
  const anchor = (parent, p = [0, 0, 0], r = [0, 0, 0]) => { const a = new THREE.Object3D(); set(a, p, r); parent.add(a); return a; };
  // peel a printed film off the glass: hinge it on one edge (+1 top / -1 bottom) inside its own group
  function hingeFilm(glassRoot, names, edge) {
    const geo = glassRoot.children[0], piv = new THREE.Group(); geo.add(piv);
    const meshes = names.map(n => geo.getObjectByName(n)).filter(Boolean);
    const box = new THREE.Box3(); meshes.forEach(m => { m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().translate(m.position)); });
    const y = edge > 0 ? box.max.y : box.min.y;
    piv.position.y = y; meshes.forEach(m => { piv.add(m); m.position.y -= y; });
    return piv;
  }

  const PI = Math.PI, PI2 = PI * 2;
  let T, update; // timeline + per-frame updater, built per product
  const view = track(slug === 'lens-shield'
    ? [[0, [0, 0, 210, 270]], [.7, [0, -30, 230, 330]], [1.6, [0, -70, 240, 380]], [2.1, [0, -30, 170, 210]], [2.6, [0, 0, 170, 210]],
      [3.05, [-25, 10, 280, 280]], [3.3, [28, 34, 210, 210]], [3.55, [28, 34, 210, 210]], [3.85, [-25, 20, 300, 260]], [4.55, [-25, 20, 300, 260]],
      [4.75, [35, 46, 130, 130]], [5.7, [35, 46, 130, 130]], [6.4, [22, 26, 190, 210]]]
    : [[0, [0, 0, 250, 320]], [.7, [0, 30, 270, 380]], [1.5, [0, 70, 300, 450]], [2.0, [0, 45, 280, 400]], [2.4, [0, 60, 300, 440]], [2.9, [0, 50, 300, 400]],
      [3.6, [0, 35, 400, 400]], [4.0, [0, 35, 400, 400]], [4.45, [0, 30, 300, 390]], [4.9, [0, 25, 330, 380]], [5.35, [22, 0, 330, 340]],
      [6.6, [22, 0, 330, 340]], [7.05, [0, 0, 250, 330]], [9.4, [0, 0, 250, 330]], [10.4, [0, 0, 240, 320]], [12, [0, 0, 270, 320]]]);

  if (slug === 'lens-shield') {
    /* ─────────────── Lens Shield ─────────────── */
    const boxG = new THREE.Group(); inner.add(boxG);
    const box = await M.lensBox(); boxG.add(box); glowPrint(box, ['lb_front_print'], .1);
    box.updateMatrixWorld(true);
    const sleeve = box.getObjectByName('lb_sleeve'), sc = sleeve.getWorldPosition(new THREE.Vector3());
    const dr = drawer(87, 134, 9.4); box.add(dr); dr.position.copy(sc);
    const tray = await M.tray(false); scene.add(tray);
    const tA = anchor(dr, [0, 0, -1.6]), tB = anchor(inner);
    const ph = phone(); inner.add(ph); ph.visible = false;
    const { lensPos } = ph.userData;
    const RING_POS = [[-14.25, -10.75], [-11.57, -31.29], [12.0, -21.82]];
    const geo = tray.children[0];
    const ringObjs = [], rA = [], rB = [], flashes = [];
    const order = [1, 0, 2]; // tray ring → lens, so paths don't cross
    RING_POS.forEach(([x, y], i) => {
      const r = M.ring(); scene.add(r); ringObjs.push(r);
      rA.push(anchor(geo, [x, y, 1.62]));
      const L = lensPos[order[i]], b = anchor(ph, [L.x, L.y, L.z], [0, PI, 0]); rB.push(b);
      const f = new THREE.Mesh(new THREE.RingGeometry(9.6, 12.5, 64), new THREE.MeshBasicMaterial({ color: 0xffc83a, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
      f.rotation.y = PI; f.position.set(L.x, L.y, L.z - 2.6); ph.add(f); flashes.push(f);
    });
    const cl = cloth(); cl.scale.setScalar(.62); ph.add(cl); cl.visible = false;
    const bump = [lensPos[2].x - 9.6, lensPos[0].y - 9.9, lensPos[0].z];

    T = {
      rot: track([[0, [-.08, -.42, 0]], [.7, [-.1, .28, 0]], [1.6, [-.18, .18, 0]], [2.2, [0, 0, 0]]]),
      slide: track([[.8, 0], [1.5, 106]]),
      boxP: track([[2.2, [0, 0, 0]], [2.8, [0, -460, -260]]]), boxR: track([[2.2, [0, 0, 0]], [2.8, [-.8, .3, 0]]]),
      tw: track([[1.65, 0], [2.1, 1]]),
      tP: track([[2.1, [0, -40, 70]], [2.6, [0, 0, 90]], [3.05, [-100, -10, 30]], [4.6, [-100, -10, 30]], [5.1, [-460, -60, -120]]]),
      tR: track([[2.1, [.35, 0, 0]], [2.6, [.12, 0, 0]], [3.05, [.12, .55, 0]]]),
      phP: track([[2.5, [0, -620, -200]], [3.05, [25, 0, 0]], [5.7, [25, 0, 0]], [6.4, [15, 0, 0]]]),
      phR: track([[2.5, [-1.1, PI + .5, 0]], [3.05, [-.22, PI - .32, 0]], [5.7, [-.18, PI - .18, 0]], [6.4, [-.3, PI - .62, .08]]]),
      cP: track([[3.05, [-90, 120, -40]], [3.15, [bump[0] - 8, bump[1] + 10, bump[2] - 5]], [3.25, [bump[0] + 8, bump[1] + 4, bump[2] - 5]], [3.35, [bump[0] - 8, bump[1] - 4, bump[2] - 5]],
        [3.45, [bump[0] + 8, bump[1] - 10, bump[2] - 5]], [3.58, [-120, -120, -50]]]),
    };
    const ringW = i => track([[3.7 + i * .26, 0], [4.05 + i * .26, 1]]);
    const hover = i => track([[4.75 + i * .3, 24], [4.93 + i * .3, 0]]);
    const RW = [0, 1, 2].map(ringW), HV = [0, 1, 2].map(hover);

    update = (sv, t) => {
      rig.rotation.set(...T.rot(sv));
      dr.position.y = sc.y - T.slide(sv);
      set(boxG, T.boxP(sv), T.boxR(sv)); boxG.visible = sv < 2.85;
      set(tB, T.tP(sv), T.tR(sv));
      follow(tray, tA, tB, T.tw(sv)); tray.visible = sv < 5.1;
      ph.visible = sv > 2.5; set(ph, T.phP(sv), T.phR(sv));
      cl.visible = sv > 3.05 && sv < 3.58; set(cl, T.cP(sv), [0, PI, Math.sin(sv * 40) * .3]);
      ringObjs.forEach((r, i) => {
        const L = lensPos[order[i]], h = HV[i](sv);
        rB[i].position.set(L.x, L.y, L.z - h);
        follow(r, rA[i], rB[i], RW[i](sv));
        r.visible = sv < 2.85 || tray.visible || RW[i](sv) > 0;
        const k = clamp(1 - Math.abs(sv - (4.93 + i * .3)) / .14);
        flashes[i].material.opacity = k * .9; flashes[i].scale.setScalar(1 + (1 - k) * .4);
      });
      S.bloomPass.strength = .5 + Math.max(...flashes.map(f => f.material.opacity)) * .2;
    };
  } else {
    /* ─────────────── HD+ / Privacy tin ─────────────── */
    const P = slug === 'privacy';
    const [top, back] = await Promise.all([M.load(P ? 'ptin_front' : 'tin_top'), M.load(P ? 'ptin_back' : 'htin_back')]);
    inner.position.z = -6.4;
    const tinG = new THREE.Group(); inner.add(tinG);
    const base = await M.tinBase({ back, embossed: !P }); tinG.add(base);
    const hinge = new THREE.Group(); hinge.position.set(0, M.TH / 2, M.BASE_H + M.LID_H - .2); tinG.add(hinge);
    const lidP = new THREE.Group(); lidP.position.set(0, -M.TH / 2, 0); hinge.add(lidP);
    const lid = await M.tinLid({ top }); lid.rotation.x = PI; lidP.add(lid);
    glowPrint(lid, ['tin_lid_print'], .18);
    const pad = M.cardPad(); pad.position.set(0, 4, .55); base.add(pad);
    const [card, env, pouch, kit, glass] = await Promise.all([M.card(), M.envelope(), P ? M.pouch() : M.hdPouch(), M.kit(), P ? M.privacyGlass() : M.glass()]);
    glowPrint(card, ['card_print'], .12);
    inner.add(card, pouch, kit); scene.add(env, glass);
    const eA = anchor(lid, [0, 0, 4.45], [0, 0, PI / 2]), eB = anchor(inner);
    const gA = anchor(inner);
    const ph = phone(); inner.add(ph); ph.visible = false;
    const fz = ph.userData.frontZ;
    const gB = anchor(ph);
    // films + glass body
    const backFilm = hingeFilm(glass, P ? ['privacy_film_back'] : ['glass_back'], -1);
    const topFilm = hingeFilm(glass, P ? ['privacy_film_front', 'gloss'] : ['glass_front_film'], 1);
    const bodyMesh = glass.getObjectByName('glass_body');
    bodyMesh.material = bodyMesh.material.clone(); bodyMesh.material.transparent = true;
    const filmMats = []; [backFilm, topFilm].forEach(f => f.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; filmMats.push(o.material); } }));
    const wp = wipe(), cl = cloth(), st = sticker(); ph.add(wp, cl, st);
    const specks = [[10, 30], [-12, -25], [18, -48]].map(([x, y]) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.9, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); m.position.set(x, y, fz + .12); ph.add(m); return m; });

    T = {
      rot: track([[0, [-.1, -.45, 0]], [.7, [-.22, -.18, 0]], [1.5, [-.4, -.05, 0]], [3.2, [-.34, .05, 0]], [4.0, [-.18, 0, 0]], [4.6, [0, 0, 0]]]),
      lift: track([[.75, 0], [.95, 12]]), ang: track([[.9, 0], [1.5, 2.55]]),
      tinP: track([[4.2, [0, 0, 0]], [4.9, [0, -440, -260]]]), tinR: track([[4.2, [0, 0, 0]], [4.9, [-.9, .3, 0]]]),
      card: [track([[1.6, [0, 4, 4.9]], [2.0, [0, 20, 110]], [2.4, [0, 20, 110]], [2.8, [160, 150, -60]]]), track([[1.6, [0, 0, 0]], [2.0, [.3, 0, 0]], [2.4, [.3, 0, 0]], [2.8, [.3, -.6, .1]]]), track([[2.55, 1], [2.85, .001]])],
      ew: track([[2.4, 0], [2.85, 1]]),
      eP: track([[2.4, [0, 160, -30]], [2.9, [0, 50, 95]], [3.2, [0, 50, 95]], [3.6, [0, 130, 10]], [4.0, [0, 130, 10]], [4.5, [0, 320, -200]]]),
      eR: track([[2.4, [-.6, 0, PI / 2]], [2.9, [.12, 0, 0]], [3.6, [.3, 0, 0]]]), eS: track([[4.2, 1], [4.5, .001]]),
      pouch: [track([[3.2, [0, 50, 93]], [3.65, [-88, 5, 80]], [4.0, [-88, 5, 80]], [4.45, [-440, -90, -120]]]), track([[3.2, [.12, 0, PI / 2]], [3.65, [.25, .32, -.06]]]), track([[3.2, .82], [4.3, .82], [4.45, .001]])],
      kit: [track([[3.25, [0, 50, 91]], [3.7, [92, 0, 84]], [4.0, [92, 0, 84]], [4.45, [440, -90, -120]]]), track([[3.25, [.12, 0, 0]], [3.7, [.25, -.36, .06]]]), track([[3.25, 1], [4.3, 1], [4.45, .001]])],
      gP: track([[4.0, [-88, 5, 81]], [4.45, [0, 30, 40]], [4.9, [0, 30, 40]]]),
      gR: track([[4.0, [.25, .32, 0]], [4.45, [0, 0, 0]], [4.88, [0, PI2, 0]]]),
      gw: track([[4.85, 0], [5.4, 1]]),
      // glass waits beside the phone while the screen is cleaned, then comes over it
      gB: track([[4.85, [108, 8, 26]], [6.68, [108, 8, 26]], [7.05, [0, 0, 48]], [7.7, [0, 0, 48]], [8.3, [0, 0, fz + .42]]]),
      gBr: track([[4.85, [.1, -.62, .06]], [6.68, [.1, -.62, .06]], [7.05, [0, 0, 0]]]),
      phP: track([[4.5, [0, -620, -200]], [5.2, [0, 0, 0]]]),
      phR: track(P
        ? [[4.5, [-1.2, .4, 0]], [5.2, [-.3, .22, 0]], [8.5, [-.26, .12, 0]], [10.4, [-.18, -.1, 0]], [10.7, [-.12, 0, 0]], [11.05, [-.1, 1.0, 0]], [11.45, [-.1, -1.0, 0]], [11.75, [-.12, 0, 0]]]
        : [[4.5, [-1.2, .4, 0]], [5.2, [-.3, .22, 0]], [8.5, [-.26, .12, 0]], [10.4, [-.18, -.18, 0]]]),
      wp: track([[5.2, [70, 110, 40]], [5.3, [-16, 46, fz + 1.2]], [5.38, [16, 26, fz + 1.2]], [5.46, [-16, 6, fz + 1.2]], [5.54, [16, -14, fz + 1.2]], [5.62, [-16, -36, fz + 1.2]], [5.72, [80, -130, 40]]]),
      cl: track([[5.62, [-80, 130, 40]], [5.7, [14, 40, fz + 1.4]], [5.77, [-14, 15, fz + 1.4]], [5.84, [14, -12, fz + 1.4]], [5.91, [-14, -40, fz + 1.4]], [6.0, [-90, -140, 40]]]),
      st: track([[6.0, [80, 90, 40]], [6.12, [10, 30, fz + 4]], [6.17, [10, 30, fz + .7]], [6.24, [10, 30, fz + 4]], [6.33, [-12, -25, fz + 4]], [6.38, [-12, -25, fz + .7]], [6.45, [-12, -25, fz + 4]],
        [6.53, [18, -48, fz + 4]], [6.58, [18, -48, fz + .7]], [6.65, [100, -100, 40]]]),
      backPeel: track([[6.9, 0], [7.45, 1]]), topPeel: track([[9.5, 0], [10.05, 1]]),
      clear: track([[9.6, 0], [10.05, 1]]),
      rip: track([[8.6, 0], [9.25, .78]]), ripA: track([[8.55, 0], [8.65, 1], [9.1, 1], [9.3, 0]]),
      glint: track([[10.0, -.4], [10.5, 1.8]]),
    };
    const body0 = bodyMesh.material.color.clone(), bodyClear = new THREE.Color(P ? 0x0c0d0e : 0x141617);
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    update = (sv, t) => {
      rig.rotation.set(...T.rot(sv));
      hinge.position.z = M.BASE_H + M.LID_H - .2 + T.lift(sv); hinge.rotation.x = T.ang(sv);
      set(tinG, T.tinP(sv), T.tinR(sv)); tinG.visible = sv < 4.95;
      const [cp, cr, cs] = T.card; set(card, cp(sv), cr(sv)); card.scale.setScalar(cs(sv)); card.visible = sv < 2.85;
      set(eB, T.eP(sv), T.eR(sv)); follow(env, eA, eB, T.ew(sv)); env.scale.setScalar(T.eS(sv)); env.visible = sv > .95 && sv < 4.5;
      for (const [o, k, from] of [[pouch, 'pouch', 3.2], [kit, 'kit', 3.25]]) { const [p, r, s] = T[k]; set(o, p(sv), r(sv)); o.scale.setScalar(s(sv)); o.visible = sv >= from && sv < 4.45; }
      set(gA, T.gP(sv), T.gR(sv));
      set(gB, T.gB(sv), T.gBr(sv));
      follow(glass, gA, gB, T.gw(sv)); glass.visible = sv >= 4.0;
      ph.visible = sv > 4.5; set(ph, T.phP(sv), T.phR(sv));
      wp.visible = sv > 5.2 && sv < 5.72; wp.position.set(...T.wp(sv)); wp.rotation.z = Math.sin(sv * 50) * .25;
      cl.visible = sv > 5.62 && sv < 6.0; cl.position.set(...T.cl(sv)); cl.rotation.z = Math.cos(sv * 50) * .25;
      st.visible = sv > 6.0 && sv < 6.65; st.position.set(...T.st(sv));
      specks.forEach((m, i) => m.visible = sv > 4.5 && sv < [6.17, 6.38, 6.58][i]);
      // peel films
      const bp = T.backPeel(sv), tp = T.topPeel(sv);
      backFilm.rotation.x = -bp * 2.4; backFilm.position.z = -bp * 30; backFilm.visible = bp < 1;
      topFilm.rotation.x = -tp * 2.4; topFilm.position.z = tp * 30; topFilm.visible = tp < 1;
      filmMats.forEach(m => m.opacity = 1);
      const c = T.clear(sv); bodyMesh.material.opacity = 1 - c * (P ? .62 : .9); bodyMesh.material.color.copy(body0).lerp(bodyClear, c); bodyMesh.material.depthWrite = c < .5;
      const fx = ph.userData.fxMat.uniforms; fx.uRip.value = T.rip(sv); fx.uRipA.value = T.ripA(sv); fx.uGlint.value = T.glint(sv);
      // privacy: the screen darkens as the phone turns away from the viewer
      let dim = 1;
      if (P && c > .5) {
        ph.getWorldDirection(n); camera.getWorldPosition(v).sub(ph.getWorldPosition(_p1)).normalize();
        const ang = Math.acos(clamp(n.dot(v), -1, 1)); dim = 1 - .94 * clamp((ang - .38) / .3);
      }
      ph.userData.screenMat.color.setScalar(dim);
    };
  }

  /* ─────────────── camera + loop ─────────────── */
  const tn = () => Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const v3 = new THREE.Vector3();
  let s = measure(), sm = s;
  function frame(t) {
    const sv = sm;
    overlays(sv);
    update(sv, t);
    let [tx, ty, w, h] = view(sv);
    const fx = mob() ? .5 : .66, fy = mob() ? .36 : .5;
    if (mob()) w *= .8;
    const D = S.fit(w / (2 * Math.min(fx, 1 - fx)), h / (2 * Math.min(fy, 1 - fy)));
    const Hv = 2 * D * tn(), Wv = Hv * camera.aspect;
    const cx = tx - (fx - .5) * Wv, cy = ty - (.5 - fy) * Hv;
    camera.position.set(cx, cy, D); camera.lookAt(cx, cy, 0);
    camera.near = Math.max(1, D / 40); camera.far = D * 30; camera.updateProjectionMatrix();
    if (S.glowMesh) { v3.set(tx, ty, 0).applyMatrix4(camera.matrixWorldInverse); const k = 3000 / -v3.z; S.glowMesh.position.set(v3.x * k, v3.y * k, -3000); }
    if (S.emberPts) { S.emberPts.scale.setScalar(D / 900); S.emberPts.material.uniforms.uPx.value = S.renderer.getPixelRatio() * D / 900; S.emberPts.position.set(cx, cy, 0); }
  }
  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '200px 0px' }).observe(root);
  new IntersectionObserver(([e]) => document.body.classList.toggle('in-story', e.isIntersecting), { threshold: .02 }).observe(root);
  (function loop() {
    requestAnimationFrame(loop);
    s = measure(); sm += (s - sm) * (Math.abs(s - sm) > 2 ? 1 : .2);
    if (!visible || document.hidden) return;
    S.render(frame);
  })();
  overlays(s); S.render(frame);
}
