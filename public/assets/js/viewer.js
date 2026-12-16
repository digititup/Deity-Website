// Product page 3D viewer: drag to orbit, switch between pack / glass / unboxed.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createStage, glowPrint, isMobile, hasWebGL, reduced } from './stage.js';
import * as M from './models.js';

const el = document.querySelector('.viewer');
const BUILD = {
  'hd-plus': { tin: M.tin, glass: () => M.glass(), inside: M.hdInside },
  privacy: { tin: M.privacyTin, glass: M.privacyGlass, inside: M.privacyInside },
  'lens-shield': { box: M.lensBox, tray: () => M.tray(), rings: M.rings },
};

if (el && hasWebGL()) init().catch(e => { console.error(e); el.querySelector('.viewer-load').textContent = '3D unavailable'; });
else if (el) el.querySelector('.viewer-load').textContent = '';

async function init() {
  const product = el.dataset.product, builders = BUILD[product];
  const S = createStage(el, { bloom: .55, embers: isMobile ? false : 28, glow: false, transparent: true });
  const { scene, camera, renderer } = S;
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: .06, enablePan: false, enableZoom: false, autoRotate: false, rotateSpeed: .7 });
  controls.minPolarAngle = Math.PI * .22; controls.maxPolarAngle = Math.PI * .78;

  const cache = {}, holder = new THREE.Group(); scene.add(holder);
  let current = null, fitD = 600, intro = 0, swapping = false;

  async function get(view) {
    if (!cache[view]) {
      const obj = await builders[view]();
      glowPrint(obj, ['tin_lid_print', 'lb_front_print', 'card_print'], .14);
      cache[view] = obj;
    }
    return cache[view];
  }
  function frameFor(obj) {
    const s = obj.userData.size;
    const flat = obj.userData.flat;
    const k = innerWidth <= 700 ? 1.5 : innerWidth <= 900 ? 1.75 : 1.22; // leave room for the copy under the product
    return S.fit(s.x * (flat ? 1.3 : 1.7) * k, s.y * (flat ? 1.9 : 1.75) * k);
  }
  async function show(view) {
    if (swapping) return; swapping = true;
    const obj = await get(view);
    if (current && current !== obj) {
      const old = current; const t0 = performance.now();
      await new Promise(r => (function out() { const k = Math.min(1, (performance.now() - t0) / 280); old.scale.setScalar(1 - k * .9); old.rotation.y = k * 1.2; k < 1 ? requestAnimationFrame(out) : r(); })());
      holder.remove(old);
    }
    obj.scale.setScalar(.1); obj.rotation.set(0, -1.4, 0);
    holder.add(obj); current = obj; intro = performance.now();
    fitD = frameFor(obj);
    const dir = camera.position.clone().sub(controls.target).normalize();
    if (!isFinite(dir.x) || dir.lengthSq() < .5) dir.set(.35, .12, 1).normalize();
    // aim below the product so it sits in the upper part of the screen, clear of the copy
    controls.target.set(0, -obj.userData.size.y * (innerWidth <= 700 ? .62 : innerWidth <= 900 ? .78 : .14), 0);
    camera.position.copy(controls.target).add(dir.multiplyScalar(fitD));
    camera.near = fitD / 50; camera.far = Math.max(fitD * 20, 5000); camera.updateProjectionMatrix();
    if (S.emberPts) { S.emberPts.scale.setScalar(fitD / 900); S.emberPts.material.uniforms.uPx.value = renderer.getPixelRatio() * fitD / 900; }
    el.querySelector('.viewer-load').style.opacity = 0;
    swapping = false;
  }

  const btns = [...document.querySelectorAll('.views button')];
  btns.forEach(b => b.addEventListener('click', () => { btns.forEach(x => x.classList.toggle('on', x === b)); show(b.dataset.view); }));
  camera.position.set(.35, .12, 1).normalize().multiplyScalar(600);
  await show(btns[0]?.dataset.view || Object.keys(builders)[0]);
  Object.keys(builders).forEach(v => get(v)); // warm the other views

  let visible = true;
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(el);
  // idle: a gentle side-to-side sway so flat products always face the viewer
  let sway = reduced ? 0 : 1, lastTouch = -9;
  renderer.domElement.addEventListener('pointerdown', () => lastTouch = S.clock.elapsedTime);

  (function loop() {
    requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    if (current) {
      const k = 1 - Math.pow(1 - Math.min(1, (performance.now() - intro) / 1100), 4);
      current.scale.setScalar(.1 + .9 * k);
      current.rotation.y = -1.4 * (1 - k);
      const t = S.clock.elapsedTime;
      sway += ((t - lastTouch > 4 && !reduced ? 1 : 0) - sway) * .03;
      holder.rotation.y = Math.sin(t * .55) * .6 * sway;
      current.position.y = Math.sin(t * 1.2) * fitD * .006;
    }
    controls.update();
    S.render();
  })();
}
