// A generic modern phone (procedural, mm units) for the installation scenes, plus the install-kit props.
// Front = +Z, back = -Z. The camera island sits top-left on the back with three lenses (where Lens Shield rings go).
import * as THREE from 'three';
import { roundRect, slab } from './models.js';

// ShapeGeometry with 0..1 UVs across the shape's box
function flat(shape, w, h) {
  const g = new THREE.ShapeGeometry(shape, 32), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + .5, p.getY(i) / h + .5);
  return g;
}

function lockScreen(w, h) {
  const S = 6, c = document.createElement('canvas'); c.width = w * S; c.height = h * S; const x = c.getContext('2d');
  const W = c.width, H = c.height;
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07070a'); g.addColorStop(.55, '#120d05'); g.addColorStop(1, '#2a1a02');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  const r = x.createRadialGradient(W / 2, H * .78, 0, W / 2, H * .78, W * .9);
  r.addColorStop(0, 'rgba(245,197,24,.55)'); r.addColorStop(.4, 'rgba(200,120,10,.18)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = r; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff'; x.textAlign = 'center';
  x.font = `300 ${W * .075}px Geist, -apple-system, Helvetica, Arial, sans-serif`; x.globalAlpha = .75;
  x.fillText('Monday 15 December', W / 2, H * .15);
  x.globalAlpha = 1; x.font = `200 ${W * .28}px Geist, -apple-system, Helvetica, Arial, sans-serif`;
  x.fillText('10:09', W / 2, H * .31);
  x.fillStyle = '#000'; const pw = W * .3, ph = W * .085; // dynamic island
  x.beginPath(); x.roundRect((W - pw) / 2, H * .022, pw, ph, ph / 2); x.fill();
  x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.roundRect(W * .34, H * .975, W * .32, W * .012, W * .006); x.fill();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  // the Deity emblem, faint, on the wallpaper
  const img = new Image(); img.src = new URL('../img/icon.svg', import.meta.url).href;
  img.onload = () => { const iw = W * .26, ih = iw * img.height / img.width; x.globalAlpha = .5; x.drawImage(img, (W - iw) / 2, H * .5, iw, ih); x.globalAlpha = 1; t.needsUpdate = true; };
  return t;
}

// screen effects in one pass: a glint band sweeping across + a ripple ring from the centre (press)
function fxMaterial(aspect) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uGlint: { value: -1 }, uRip: { value: 0 }, uRipA: { value: 0 }, uAspect: { value: aspect } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `uniform float uGlint, uRip, uRipA, uAspect; varying vec2 vUv;
      void main(){
        float d = vUv.x * .8 + vUv.y * .6 - uGlint;
        float glint = exp(-d * d * 900.) * .9 + exp(-d * d * 60.) * .12;
        vec2 p = (vUv - .5) * vec2(uAspect, 1.);
        float r = length(p);
        float ring = exp(-pow((r - uRip) * 34., 2.)) * uRipA;
        float fill = smoothstep(uRip, uRip - .25, r) * uRipA * .08;
        vec3 col = vec3(1.) * glint + vec3(1., .78, .25) * (ring + fill);
        gl_FragColor = vec4(col, 1.);
      }`,
  });
}

export function phone({ w = 75.5, h = 153, d = 8.2, r = 11 } = {}) {
  const G = new THREE.Group(); G.name = 'phone';
  const b = 1.1;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3a3b3f, metalness: .92, roughness: .28 });
  const body = slab(roundRect(w - 2 * b, h - 2 * b, r - b), d - 2 * b, frameMat, b); body.position.z = -d / 2 + b; G.add(body);

  // front: black glass with the display
  const front = new THREE.Mesh(flat(roundRect(w - .9, h - .9, r - .45), w, h), new THREE.MeshPhysicalMaterial({ color: 0x030303, roughness: .06, clearcoat: 1, metalness: 0 }));
  front.position.z = d / 2 + .12; G.add(front);
  const sw = w - 5.6, sh = h - 5.6;
  const screenMat = new THREE.MeshBasicMaterial({ map: lockScreen(sw, sh), toneMapped: false });
  const screen = new THREE.Mesh(flat(roundRect(sw, sh, r - 3), sw, sh), screenMat); screen.position.z = d / 2 + .22; G.add(screen);
  const fx = new THREE.Mesh(flat(roundRect(sw, sh, r - 3), sw, sh), fxMaterial(sw / sh)); fx.position.z = d / 2 + 1.4; fx.renderOrder = 5; G.add(fx);

  // back: frosted glass + camera island with three lenses
  const backMat = new THREE.MeshStandardMaterial({ color: 0x0b0c0d, roughness: .62, metalness: 0, envMapIntensity: .3 }); // frosted black glass
  const back = new THREE.Mesh(flat(roundRect(w - .9, h - .9, r - .45), w, h), backMat); back.rotation.y = Math.PI; back.position.z = -d / 2 - .12; G.add(back);
  const BW = 41, bx = -w / 2 + 4.5 + BW / 2, by = h / 2 - 4.5 - BW / 2, bd = 1.8;
  const bump = slab(roundRect(BW - 1.2, BW - 1.2, 9), bd - .6, new THREE.MeshPhysicalMaterial({ color: 0x232428, roughness: .12, metalness: .2, clearcoat: 1 }), .6);
  bump.rotation.y = Math.PI; bump.position.set(bx, by, -d / 2); G.add(bump);
  const housing = new THREE.MeshStandardMaterial({ color: 0x55575c, metalness: 1, roughness: .25 });
  const lensGlass = new THREE.MeshPhysicalMaterial({ color: 0x04060a, roughness: .02, metalness: .3, clearcoat: 1, iridescence: .6, iridescenceIOR: 1.6 });
  const LENS = [[-9.6, 9.9], [-9.6, -9.9], [9.6, 0]];
  const zTop = -d / 2 - bd; // outer face of the island
  const lensPos = [];
  for (const [lx, ly] of LENS) {
    const hou = new THREE.Mesh(new THREE.CylinderGeometry(8.1, 8.3, 1.6, 64), housing); hou.rotation.x = Math.PI / 2; hou.position.set(bx + lx, by + ly, zTop - .8); G.add(hou);
    const gl = new THREE.Mesh(new THREE.CircleGeometry(6.3, 64), lensGlass); gl.rotation.y = Math.PI; gl.position.set(bx + lx, by + ly, zTop - 1.62); G.add(gl);
    const iris = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.4, 48), new THREE.MeshStandardMaterial({ color: 0x1a2238, metalness: .6, roughness: .2 })); iris.rotation.y = Math.PI; iris.position.set(bx + lx, by + ly, zTop - 1.64); G.add(iris);
    lensPos.push(new THREE.Vector3(bx + lx, by + ly, zTop - 1.6));
  }
  const flash = new THREE.Mesh(new THREE.CircleGeometry(2.6, 32), new THREE.MeshStandardMaterial({ color: 0xf2e6c4, roughness: .3, emissive: 0x332a10 }));
  flash.rotation.y = Math.PI; flash.position.set(bx + 9.6, by + 13.6, zTop - .02); G.add(flash);

  // side buttons
  const btn = (x, y, len) => { const m = slab(roundRect(1.2, len, .55), 2.6, frameMat); m.position.set(x, y, -1.3); G.add(m); };
  btn(w / 2 + .35, 22, 16); btn(-w / 2 - .35, 34, 9); btn(-w / 2 - .35, 18, 14); btn(-w / 2 - .35, 2, 14);

  G.userData = { w, h, d, screen, screenMat, fx, fxMat: fx.material, lensPos, frontZ: d / 2 + .25 };
  return G;
}

// install-kit props: wet wipe, microfibre cloth, dust-removal sticker
function clothTex(base, fleck) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  let sd = 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 5000; i++) { x.fillStyle = fleck; x.globalAlpha = r() * .25; x.fillRect(r() * 256, r() * 256, 1, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function wipe() {
  const m = new THREE.Mesh(new THREE.BoxGeometry(46, 46, 1.2, 1, 1, 1), new THREE.MeshStandardMaterial({ map: clothTex('#b9bcb8', '#556'), roughness: 1, envMapIntensity: .35 }));
  m.name = 'wet_wipe'; return m;
}
export function cloth() {
  const m = new THREE.Mesh(new THREE.BoxGeometry(56, 56, 1.4), new THREE.MeshStandardMaterial({ map: clothTex('#5b5e63', '#222'), roughness: 1 }));
  m.name = 'microfibre_cloth'; return m;
}
export function sticker() {
  const G = new THREE.Group(); G.name = 'dust_sticker';
  const a = new THREE.Mesh(new THREE.BoxGeometry(34, 20, .4), new THREE.MeshStandardMaterial({ color: 0xf5c518, roughness: .5 }));
  const tab = new THREE.Mesh(new THREE.BoxGeometry(8, 20, .42), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .5 })); tab.position.x = 17;
  G.add(a, tab); return G;
}
// black drawer that slides out of the Lens Shield sleeve
export function drawer(W, H, T) {
  const G = new THREE.Group(); G.name = 'lb_drawer';
  const m = new THREE.MeshStandardMaterial({ color: 0x141414, roughness: .8 });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, H, .8), m); floor.position.z = -T / 2 + .4;
  const wall = (w, h, x, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, T), m); b.position.set(x, y, 0); G.add(b); };
  wall(.8, H, -W / 2 + .4, 0); wall(.8, H, W / 2 - .4, 0); wall(W, .8, 0, -H / 2 + .4); wall(W, .8, 0, H / 2 - .4);
  G.add(floor); return G;
}
