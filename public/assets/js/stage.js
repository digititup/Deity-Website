// Shared 3D stage: renderer, dark studio reflections, gold rim light, restrained bloom and a few drifting sparks.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const isMobile = matchMedia('(max-width: 900px)').matches || matchMedia('(pointer: coarse)').matches;
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

export function createStage(container, { fov = 30, bloom = 0.85, embers = true, glow = true, glowK = 1, transparent = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, powerPreference: 'high-performance', alpha: transparent });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.75 : 2));
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x040404, transparent ? 0 : 1);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 10, 9000);
  scene.add(camera);

  // dark studio with soft boxes: gives the matte-black tin real reflections
  {
    const env = new THREE.Scene(); env.background = new THREE.Color(0x020202);
    const box = (w, h, p, k, col = 0xffffff) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(...p); m.lookAt(0, 0, 0); env.add(m);
    };
    box(1.6, 9, [-6, 1.5, 4], 3.6);
    box(1.2, 9, [6.5, .5, 2.5], 1.5, 0xffd27a); // warm gold strip
    box(10, 2.2, [0, 8, 1], 1.4);
    box(2.5, 7, [0, 0, -8], 1.4, 0xffc040);    // gold back kicker
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0).texture;
    scene.environmentIntensity = 1.0;
    pm.dispose();
  }
  const key = new THREE.DirectionalLight(0xfff4e6, 2.6); key.position.set(-260, 420, 520);
  const rimL = new THREE.DirectionalLight(0xffb020, 3.2); rimL.position.set(-520, 160, -420);   // gold edge light
  const rimR = new THREE.DirectionalLight(0xffd070, 1.5); rimR.position.set(560, 60, -380);
  const fill = new THREE.DirectionalLight(0xffffff, .55); fill.position.set(80, 60, 900);
  scene.add(key, rimL, rimR, fill, new THREE.AmbientLight(0xffffff, .06));

  // radial gold glow behind the product, locked to the camera
  let glowMesh = null;
  if (glow) {
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    const g = x.createRadialGradient(256, 256, 0, 256, 256, 256);
    g.addColorStop(0, `rgba(255,196,40,${.42 * glowK})`); g.addColorStop(.25, `rgba(200,130,10,${.16 * glowK})`); g.addColorStop(.6, `rgba(60,35,0,${.05 * glowK})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    glowMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    glowMesh.position.z = -3000; glowMesh.renderOrder = -10;
    camera.add(glowMesh);
  }

  // embers
  let emberPts = null;
  if (embers) {
    const N = typeof embers === 'number' ? embers : isMobile ? 160 : 320, pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - .5) * 1100; pos[i * 3 + 1] = (Math.random() - .5) * 800; pos[i * 3 + 2] = (Math.random() - .5) * 700; seed[i] = Math.random(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
      uniforms: { uTime: { value: 0 }, uPx: { value: renderer.getPixelRatio() }, uBoost: { value: 1 } },
      vertexShader: `attribute float aSeed; uniform float uTime, uPx; varying float vA;
        void main(){ vec3 p = position; float sp = 4. + aSeed * 9.;
          p.y = mod(p.y + 400. + uTime * sp, 800.) - 400.;
          p.x += sin(uTime * (.12 + aSeed * .2) + aSeed * 40.) * 14.;
          vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
          gl_PointSize = max(2.2 * uPx, (1.8 + aSeed * 2.) * uPx * (900. / -mv.z));
          float edge = smoothstep(400., 250., abs(p.y)); vA = edge * (.25 + aSeed * .35); }`,
      fragmentShader: `uniform float uBoost; varying float vA;
        void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); a *= a;
          gl_FragColor = vec4(vec3(1., .72, .18) * 1.6 * uBoost, a * vA * .7); }`,
    });
    emberPts = new THREE.Points(geo, mat); emberPts.frustumCulled = false; scene.add(emberPts);
  }

  // multisampled target: without it the post-processing chain is not anti-aliased and thin edges shimmer while moving
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { samples: isMobile ? 4 : 4, type: THREE.HalfFloatType }));
  composer.addPass(new RenderPass(scene, camera));
  // bloom writes opaque alpha, so a transparent stage (product pages) goes without it
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(256, 256), isMobile ? bloom * .6 : bloom, .32, .86);
  if (!transparent) composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  const size = new THREE.Vector2();
  function resize() {
    const w = container.clientWidth || innerWidth, h = container.clientHeight || innerHeight;
    if (w === size.x && h === size.y) return;
    size.set(w, h);
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloomPass.resolution.set(w / 2, h / 2);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    if (glowMesh) { const hh = 2 * 3000 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); glowMesh.scale.set(hh * 1.15, hh * 1.15, 1); }
  }
  resize();
  new ResizeObserver(resize).observe(container);

  // camera framing helper: distance that fits a w×h box at the target
  function fit(w, h, aspect = camera.aspect) {
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return Math.max(h / (2 * t), w / (2 * t * aspect));
  }

  const clock = new THREE.Clock();
  function render(extra) {
    const t = clock.getElapsedTime();
    if (emberPts) emberPts.material.uniforms.uTime.value = t;
    extra?.(t);
    composer.render();
  }

  return { THREE, renderer, scene, camera, composer, bloomPass, glowMesh, emberPts, resize, fit, render, clock, size };
}

// make the gold print on a pack glow softly (emissive = the artwork itself, so black stays black)
export function glowPrint(root, names, intensity = .35) {
  const mats = [];
  root.traverse(o => {
    if (o.isMesh && names.some(n => o.name.includes(n)) && o.material.map) {
      o.material = o.material.clone();
      o.material.emissive = new THREE.Color(0xffd36a);
      o.material.emissiveMap = o.material.map;
      o.material.emissiveIntensity = intensity;
      mats.push(o.material);
    }
  });
  return mats;
}

// keyframe track: keys = [[s, value|array], ...]; eased between keys
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export function track(keys) {
  return s => {
    if (s <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (s <= keys[i][0]) {
        const [s0, a] = keys[i - 1], [s1, b] = keys[i];
        const k = ease((s - s0) / (s1 - s0));
        return Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * k) : a + (b - a) * k;
      }
    }
    return keys[keys.length - 1][1];
  };
}
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
