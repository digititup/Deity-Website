// Deity product 3D models (adapted for the website: WebP textures, path relative to this file).
// Deity product 3D models. Units: millimetres. Shape space: X = width, Y = length (up), Z = thickness (front = +Z).
// Every printed face is a perspective-corrected crop of the client's own product photos (tex/*.png),
// and every outline (screen protector, tray notch, box hang tab + hole) is traced from those photos (tex/*.json).
import * as THREE from 'three';

const TL = new THREE.TextureLoader();
const TEX = new URL('../tex/', import.meta.url); // assets/tex/*.webp + *.json
const cache = {};
async function load(name) {
  if (cache[name]) return cache[name];
  const [meta, tex] = await Promise.all([
    fetch(new URL(`${name}.json`, TEX)).then(r => r.json()),
    TL.loadAsync(new URL(`${name}.webp`, TEX).href),
  ]);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.name = name;
  return (cache[name] = { meta, tex });
}

const shapeFromPts = (pts, holes = []) => {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return s;
};
function roundRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
const rectPts = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];

// flat printed face: shape in body-centred mm, UVs mapped into the photo texture frame
function face(shape, { meta, tex }, opts = {}) {
  const g = new THREE.ShapeGeometry(shape, 24);
  const [mt, mr, mb, ml] = meta.margin;
  const TW = meta.texW / meta.pxmm, TH = meta.texH / meta.pxmm;
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    uv.setXY(i, (p.getX(i) + meta.W / 2 + ml) / TW, (p.getY(i) + meta.H / 2 + mb) / TH);
  }
  const m = new THREE.MeshStandardMaterial({
    map: tex, roughness: opts.roughness ?? 0.55, metalness: opts.metalness ?? 0,
    alphaTest: opts.transparent ? 0.02 : 0.5, transparent: !!opts.transparent, side: THREE.FrontSide,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, envMapIntensity: opts.env ?? .35,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.name = opts.name || tex.name;
  return mesh;
}
function slab(shape, depth, mat, bevel) {
  const g = new THREE.ExtrudeGeometry(shape, bevel
    ? { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 24 }
    : { depth, bevelEnabled: false, curveSegments: 24 });
  return new THREE.Mesh(g, mat);
}
const backSide = (mesh, z) => { mesh.rotation.y = Math.PI; mesh.position.z = z; return mesh; };

/* ---------- Tin body (94.5 x 180 x 13 mm): hollow base tray + overlapping lid, as in the open-tin photos ----------
   base: black outside, brushed-silver liner inside (photo 20261202_151645); lid: black, lined with charcoal foam. */
const TW = 94.5, TH = 180, TR = 7, BASE_H = 6.4, LID_H = 6.6, WALL = .7;
const tinBlack = new THREE.MeshStandardMaterial({ color: 0x0d0d0e, roughness: 0.42, metalness: 0.55, name: 'tin_black' });
const tinSilver = new THREE.MeshStandardMaterial({ color: 0x80838a, roughness: 0.46, metalness: 0.8, name: 'tin_silver' }); // web: a touch darker so the liner doesn't bloom
let foamMat;
function foam() { // speckled charcoal foam (open-cell look) as a canvas texture
  if (foamMat) return foamMat;
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#1c1c1d'; x.fillRect(0, 0, 512, 512);
  let sd = 9; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 26000; i++) { const g = 30 + r() * 70 | 0; x.fillStyle = `rgb(${g},${g},${g})`; x.fillRect(r() * 512, r() * 512, 1 + r() * 2, 1 + r() * 2); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.02, .02); t.name = 'foam';
  return (foamMat = new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0, name: 'foam' }));
}
const ringShape = (w, h, r, t) => { const s = roundRect(w, h, r); s.holes.push(roundRect(w - 2 * t, h - 2 * t, Math.max(r - t, .5))); return s; };
// open tray: floor + walls. z = 0 at the outside of the floor, walls rise to +h
function tray3(w, h, r, depth, outMat, inMat) {
  const G = new THREE.Group();
  const walls = slab(ringShape(w, h, r, WALL), depth, outMat); walls.name = 'walls';
  const floor = slab(roundRect(w, h, r), .5, outMat); floor.name = 'floor';
  const liner = slab(ringShape(w - 2 * WALL + .02, h - 2 * WALL + .02, r - WALL, .12), depth - .55, inMat); liner.position.z = .5; liner.name = 'liner';
  const linerFloor = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(w - 2 * WALL, h - 2 * WALL, r - WALL), 24), inMat);
  linerFloor.position.z = .52; linerFloor.name = 'liner_floor';
  G.add(walls, floor, liner, linerFloor); return G;
}
// "PREMIUM HD+" pressed into the base floor (seen mirrored on the silver floor inside, video 20261202_151605 @144 s;
// so it reads correctly on the outside of the tin). Bump-mapped decal, ~46 x 5.5 mm, 9 mm in from the bottom edge.
function embossTex() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 128); x.fillStyle = '#fff';
  x.font = '900 104px "Arial Black", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('PREMIUM HD+', 512, 68);
  const t = new THREE.CanvasTexture(c); t.name = 'emboss_premium_hd'; return t;
}
function emboss(mat, z, flip) {
  const t = embossTex();
  const m = mat.clone(); m.bumpMap = t; m.bumpScale = flip ? -2.5 : 6;
  if (!flip) { const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'); x.drawImage(t.image, 0, 0);
    x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(0, 0, 1024, 128); // white floor, darker letters
    x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 0, 1024, 128);
    m.map = new THREE.CanvasTexture(c); m.map.colorSpace = THREE.SRGBColorSpace; } m.polygonOffset = true; m.polygonOffsetFactor = -4; m.side = THREE.DoubleSide; m.name = mat.name + "_emboss";
  const d = new THREE.Mesh(new THREE.PlaneGeometry(46, 5.75), m); d.name = 'emboss_PREMIUM_HD';
  d.position.set(0, -TH / 2 + 9.5, z); if (flip) { d.rotation.y = Math.PI; } return d;
}
// base tray (opening up, +Z) with optional printed bottom
async function tinBase({ back, embossed } = {}) {
  const G = new THREE.Group(); G.name = 'tin_base';
  G.add(tray3(TW - .8, TH - .8, TR - .4, BASE_H, tinBlack, tinSilver));
  if (back) { const bk = backSide(face(roundRect(TW - .8, TH - .8, TR - .4), back, { name: 'tin_back_print', roughness: .38, metalness: .35 }), -.1); G.add(bk); }
  if (embossed) { if (!back) G.add(emboss(tinBlack, -.05, true)); const inner = emboss(tinSilver, .58, false); inner.scale.x = -1; G.add(inner); } // inner copy reads mirrored, as filmed
  return G;
}
// lid (opening down, -Z when closed): tray flipped, foam lining, printed top
async function tinLid({ top }) {
  const G = new THREE.Group(); G.name = 'tin_lid';
  const t = tray3(TW, TH, TR, LID_H, tinBlack, tinBlack); G.add(t);
  const pad = slab(roundRect(TW - 2 * WALL - .4, TH - 2 * WALL - .4, TR - 1), 3.2, foam()); pad.position.z = .55; pad.name = 'lid_foam'; G.add(pad);
  const art = backSide(face(roundRect(TW, TH, TR), top, { name: 'tin_lid_print', roughness: .38, metalness: .35 }), -.1);
  art.rotation.y = 0; art.rotation.x = Math.PI; art.position.z = -.1; // print faces -Z (outside of the lid floor), upright when closed
  G.add(art); return G;
}
// hang tab on the back of the Privacy tin: dark card, sombrero slot, metal eyelet (traced from 20261208_152120)
function tabShape() {
  const s = new THREE.Shape(), x0 = -18.6, x1 = 18.6, y0 = 69.2, y1 = 104.2, rt = 3, rb = 1.5;
  s.moveTo(x0 + rb, y0); s.lineTo(x1 - rb, y0); s.quadraticCurveTo(x1, y0, x1, y0 + rb); s.lineTo(x1, y1 - rt); s.quadraticCurveTo(x1, y1, x1 - rt, y1);
  s.lineTo(x0 + rt, y1); s.quadraticCurveTo(x0, y1, x0, y1 - rt); s.lineTo(x0, y0 + rb); s.quadraticCurveTo(x0, y0, x0 + rb, y0);
  const h = new THREE.Path(), yc = 91.6, rr = 2.4, xa = -12.2, xb = 12.6;
  h.moveTo(xa, yc - rr); h.lineTo(xb, yc - rr); h.absarc(xb, yc, rr, -Math.PI / 2, Math.PI / 2, false);
  h.lineTo(4.4, yc + rr); h.quadraticCurveTo(4.2, 97.4, .5, 97.4); h.quadraticCurveTo(-3.2, 97.4, -3.4, yc + rr);
  h.lineTo(xa, yc + rr); h.absarc(xa, yc, rr, Math.PI / 2, Math.PI * 1.5, false);
  s.holes.push(h); return s;
}
async function closedTin({ top, back, tab, name, embossed }) {
  const G = new THREE.Group(); G.name = name;
  const base = await tinBase({ back, embossed }); G.add(base);
  const lid = await tinLid({ top }); lid.rotation.x = Math.PI; lid.position.z = BASE_H + LID_H - .2; G.add(lid); // lid overlaps the base rim by .2 mm
  if (tab) {
    const full = await load(tab), shp = tabShape(); shp.curves; // tab sits behind the back panel
    const card = slab(shp, .45, new THREE.MeshStandardMaterial({ color: 0x2b2c2e, roughness: .7 })); card.position.z = -.62; card.name = 'hang_tab';
    const print = backSide(face(shp, full, { name: 'hang_tab_print', roughness: .6 }), -.7);
    const eyelet = new THREE.Mesh(new THREE.TorusGeometry(2.05, .62, 16, 48), new THREE.MeshStandardMaterial({ color: 0xb9bcc0, metalness: 1, roughness: .25 }));
    eyelet.position.set(.4, 73.9, -.85); eyelet.name = 'eyelet';
    G.add(card, print, eyelet);
  }
  return G;
}

/* ---------- 1. Premium HD+ tempered-glass tin: retail back + hang tab, the Privacy back layout with the title set to
   "PREMIUM HD+" (htin_back = ptin_back with the PRIVACY title replaced). Inside floor keeps the "PREMIUM HD+" emboss. ---------- */
export async function tin() {
  return center(await closedTin({ top: await load('tin_top'), back: await load('htin_back'), tab: 'htin_backfull', name: 'Deity_Tin_PremiumHD', embossed: true }));
}

/* ---------- 1b. Premium PRIVACY tempered-glass tin: front + printed back + hang tab (shoot 2026-12-08) ---------- */
export async function privacyTin() {
  return center(await closedTin({ top: await load('ptin_front'), back: await load('ptin_back'), tab: 'ptin_backfull', name: 'Deity_Tin_PremiumPrivacy' }));
}

/* ---------- 2. Premium HD AR+AF screen protector (glass + printed film, traced outline) ---------- */
export async function glass(fn = 'glass_front', bn = 'glass_back', name = 'Deity_ScreenProtector_AR_AF', tint = 0x1b1d1c) {
  const f = await load(fn), b = await load(bn);
  const G = new THREE.Group(); G.name = name;
  const shp = shapeFromPts(f.meta.outline);
  const edge = new THREE.MeshPhysicalMaterial({ color: tint, roughness: .1, metalness: 0, clearcoat: 1 });
  const body = slab(shp, 0.55, edge); body.name = 'glass_body';
  const top = face(shp, f, { name: 'glass_front_film', roughness: .25 }); top.position.z = 0.6;
  const bot = backSide(face(shapeFromPts(b.meta.outline), b, { name: 'glass_back', roughness: .15 }), -0.08);
  G.add(body, top, bot);
  return center(G);
}

/* ---------- 3. Lens Shield retail box (92 x 141 x 12 mm sleeve + hang tab with hole) ---------- */
export async function lensBox() {
  const f = await load('lb_front'), b = await load('lb_back');
  const G = new THREE.Group(); G.name = 'Deity_LensShield_Box';
  const W = 92, H = 141, T = 12;
  const paper = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: .75 });
  // open bottom end: black drawer inside a cream board frame
  const c = document.createElement('canvas'); c.width = 920; c.height = 120;
  const x = c.getContext('2d'); x.fillStyle = '#e8e2cf'; x.fillRect(0, 0, 920, 120);
  x.fillStyle = '#141414'; x.fillRect(10, 10, 900, 100); x.fillStyle = '#d9d2bd'; x.fillRect(14, 96, 892, 6);
  const endTex = new THREE.CanvasTexture(c); endTex.colorSpace = THREE.SRGBColorSpace; endTex.name = 'lb_end';
  const endMat = new THREE.MeshStandardMaterial({ map: endTex, roughness: .8 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(W - .2, H - .2, T - .2), [paper, paper, paper, endMat, paper, paper]);
  box.name = 'lb_sleeve'; G.add(box);
  const fr = face(shapeFromPts(rectPts(W, H)), f, { name: 'lb_front_print', roughness: .45 }); fr.position.z = T / 2 + .1;
  // back panel continues up into the hang tab
  const tabShape = shapeFromPts(b.meta.outline, b.meta.holes);
  const tab = slab(tabShape, 0.45, paper); tab.position.z = -T / 2 - .45; tab.name = 'lb_tab';
  const bk = backSide(face(tabShape, b, { name: 'lb_back_print', roughness: .45 }), -T / 2 - .55);
  G.add(fr, tab, bk);
  return center(G);
}

/* ---------- 4. Lens ring (Cherry red anodised aluminium bezel + tempered glass, OD 18.6 mm) ---------- */
const ringMetal = new THREE.MeshPhysicalMaterial({ color: 0x1f0a0e, metalness: .8, roughness: .3, clearcoat: .6, clearcoatRoughness: .2 });
const ringGlass = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: .02, transmission: 1, thickness: .4, ior: 1.52, clearcoat: 1, transparent: true, opacity: .35 });
export function ring() {
  const G = new THREE.Group(); G.name = 'Deity_LensRing';
  const R = 9.3, Ri = 6.4; // outer, glass radius
  const prof = [
    [Ri - .05, 0], [R - .15, 0], [R, .15], [R, .75], [R - .35, .85], // lower lip
    [R - .35, 1.65], [R - .55, 2.05], [R - 1.0, 2.2], [Ri + .6, 2.2], [Ri + .2, 2.05], [Ri, 1.8], [Ri - .05, 1.8], [Ri - .05, 0],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 96), ringMetal);
  body.rotation.x = Math.PI / 2; body.name = 'ring_bezel';
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(Ri, Ri, .35, 96), ringGlass);
  gl.rotation.x = Math.PI / 2; gl.position.z = 1.55; gl.name = 'ring_glass';
  G.add(body, gl);
  return G;
}

/* ---------- 5. Lens tray card (traced stadium outline with removal-tool notch) + 3 rings ---------- */
const RING_POS = [[-14.25, -10.75], [-11.57, -31.29], [12.0, -21.82]]; // measured from the tray photo
export async function tray(withRings = true) {
  const t = await load('tray');
  const G = new THREE.Group(); G.name = 'Deity_LensShield_Tray';
  const shp = shapeFromPts(hull(t.meta.outline)); // white acrylic base is a full stadium; the notch is only in the dark sticker
  const white = new THREE.MeshStandardMaterial({ color: 0xeceee9, roughness: .5 });
  const body = slab(shp, 1.6, white); body.name = 'tray_body';
  const top = face(shp, t, { name: 'tray_print', roughness: .4 }); top.position.z = 1.7;
  G.add(body, top);
  if (withRings) for (const [x, y] of RING_POS) { const r = ring(); r.position.set(x, y, 1.62); G.add(r); }
  return center(G);
}

/* ---------- 6. Three loose rings, arranged as in the product photo ---------- */
export function rings() {
  const G = new THREE.Group(); G.name = 'Deity_LensRings_x3';
  [[0, 11], [-10.5, -6], [10.5, -6]].forEach(([x, y]) => { const r = ring(); r.position.set(x, y, 0); G.add(r); });
  return center(G);
}

/* ---------- 7. Welcome card (54 x 85.6 mm) ---------- */
export async function card() {
  const c = await load('card');
  const G = new THREE.Group(); G.name = 'Deity_WelcomeCard';
  const shp = roundRect(54, 85.6, 3);
  const edge = new THREE.MeshStandardMaterial({ color: 0x5c5f63, roughness: .7 });
  const body = slab(shp, .5, edge); body.name = 'card_body';
  const top = face(shp, c, { name: 'card_print', roughness: .6 }); top.position.z = .58;
  const back = backSide(face(shp, await load('pcard_back'), { name: 'card_back_print', roughness: .7 }), -.08); // white back (20261208_153559)
  G.add(body, top, back);
  return center(G);
}

/* ---------- Privacy-pack contents (shoot 2026-12-08). Sizes: envelope/pouch fit the 92 x 178 mm tin well;
   kit is an estimate (no ruler in the photos), aspect taken from the photos. ---------- */
// Privacy glass (photos 20261208_153353 front, 153242 back): black-tinted tempered glass with a black print border,
// covered by a printed protective film whose top/bottom pull tabs are clear plastic that overhangs the glass.
export async function privacyGlass() {
  // Both photos are rectified on the glass itself (tools/glass_tex.py, 72 x 146.5 mm body, R 9.5), so print, glass
  // and the film's pull tabs line up front and back. Built like the HD+ protector: dark glass slab + film faces.
  const f = await load('pglass_front'), b = await load('pglass_back');
  const G = new THREE.Group(); G.name = 'Deity_ScreenProtector_Privacy';
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0b0b, roughness: .08, metalness: 0, clearcoat: 1, clearcoatRoughness: .05, name: 'privacy_glass' });
  const body = slab(shapeFromPts(f.meta.body), .5, glassMat); body.name = 'glass_body';
  const top = face(shapeFromPts(f.meta.outline), f, { name: 'privacy_film_front', roughness: .6, env: .06, transparent: true }); top.position.z = .56;
  // clear gloss sheet over the film: crisp highlights instead of a milky wash across the print
  const glossMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .04, metalness: 0, transparent: true, opacity: .1, clearcoat: 1, envMapIntensity: .7, depthWrite: false, name: 'privacy_gloss' });
  const gloss = new THREE.Mesh(new THREE.ShapeGeometry(shapeFromPts(f.meta.body), 24), glossMat); gloss.position.z = .6; gloss.name = 'gloss';
  const bot = backSide(face(shapeFromPts(b.meta.outline), b, { name: 'privacy_film_back', roughness: .6, env: .06, transparent: true }), -.06);
  G.add(body, top, bot, gloss);
  return center(G);
}

function chamferRect(w, h, c) {
  const x = w / 2, y = h / 2;
  return shapeFromPts([[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]]);
}
async function flatItem({ name, front, back, shape, depth, edge, bevel = 0, backShape }) {
  const f = await load(front);
  const G = new THREE.Group(); G.name = name;
  const body = slab(shape, depth, new THREE.MeshStandardMaterial({ color: edge, roughness: .8 }), bevel); body.name = name + '_body';
  const top = face(shape, f, { name: name + '_front', roughness: .7 }); top.position.z = depth + bevel + .08;
  G.add(body, top);
  if (back) G.add(backSide(face(backShape || shape, await load(back), { name: name + '_back', roughness: .7 }), -bevel - .08));
  return center(G);
}
// white paper envelope 170 x 88: printed front, flap + gold "original design" seal on the back
export async function envelope() {
  return flatItem({ name: 'Deity_Envelope', front: 'env_front', back: 'env_back', shape: chamferRect(170, 88, 3), depth: 1.2, edge: 0xe9e9e6 });
}
// installation accessory kit sachet (wet wipe, cleaning cloth, dust-removal sticker)
export async function kit() {
  return flatItem({ name: 'Deity_InstallKit', front: 'kit_front', back: 'kit_back', shape: roundRect(125, 72, 2), depth: 2.2, edge: 0xdcdcd8, bevel: .4 });
}
// black welcome pouch (gold print front, plain back), traced outline
export async function pouch() {
  const f = await load('pouch_front'), b = await load('pouch_back');
  return flatItem({ name: 'Deity_WelcomePouch', front: 'pouch_front', back: 'pouch_back', shape: shapeFromPts(f.meta.outline), backShape: shapeFromPts(b.meta.outline), depth: 1.0, edge: 0x1d1e1d });
}
// foam pad that holds the welcome card on top of the glass (photo 20261202_151645)
function cardPad() { const p = slab(roundRect(66, 104, 2), 4, foam()); p.name = 'card_foam_pad'; return p; }

// HD+ pack pouch: the same black welcome pouch as the Privacy pack (172 mm tall). The HD+ photo 20261202_152607
// only showed it crumpled/folded at the top, so the flat Privacy pouch photos are used for its true size.
export async function hdPouch() {
  const f = await load('pouch_front'), b = await load('pouch_back');
  return flatItem({ name: 'Deity_WelcomePouch_HD', front: 'pouch_front', back: 'pouch_back', shape: shapeFromPts(f.meta.outline), backShape: shapeFromPts(b.meta.outline), depth: 1.0, edge: 0x1d1e1d });
}

/* ---------- Inside the pack, laid out as unboxed in video 20261202_151218 (@19 s) and 151605:
   lid open (foam-lined) holding the envelope; silver base with the foam pad and welcome card;
   what came out of the envelope (152454, 152606) beside it: install kit, black pouch, and the glass from the pouch. ---------- */
async function insideScene({ name, top, back, embossed, glassFn, pouchFn }) {
  const G = new THREE.Group(); G.name = name;
  const lid = await tinLid({ top }); lid.position.set(-TW - 14, 0, 0); G.add(lid);
  const env = await envelope(); env.rotation.z = Math.PI / 2; env.position.set(0, 0, 3.75 + .7); lid.add(env); // resting on the lid foam
  const base = await tinBase({ back, embossed }); G.add(base);
  const pad = cardPad(); pad.position.set(0, 4, .55); base.add(pad);
  const cd = await card(); cd.position.set(0, 4, 4.9); base.add(cd);
  const gx = TW / 2 + 16;
  const gl = await glassFn(); gl.position.set(gx + 40, 0, .5); G.add(gl);
  const po = await pouchFn(); po.position.set(gx + 80 + 18 + 46, 0, .6); G.add(po);
  const kt = await kit(); kt.rotation.z = Math.PI / 2; kt.position.set(gx + 80 + 18 + 92 + 18 + 36, 20, 1.3); G.add(kt);
  return center(G, true);
}
export async function hdInside() {
  return insideScene({ name: 'Deity_PremiumHD_Unboxed', top: await load('tin_top'), back: await load('htin_back'), embossed: true, glassFn: () => glass(), pouchFn: hdPouch });
}
// Privacy pack was not filmed open: same tin and inserts, so it follows the HD+ unboxing layout
export async function privacyInside() {
  return insideScene({ name: 'Deity_Privacy_Unboxed', top: await load('ptin_front'), back: await load('ptin_back'), glassFn: privacyGlass, pouchFn: pouch });
}

function hull(P) { // monotone-chain convex hull
  const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function center(G, flat = false) {
  const b = new THREE.Box3().setFromObject(G), c = b.getCenter(new THREE.Vector3());
  const W = new THREE.Group(); W.name = G.name; G.name += '_geo';
  G.position.sub(c); W.add(G);
  W.userData.size = b.getSize(new THREE.Vector3()); W.userData.flat = flat;
  W.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return W;
}

export const PRODUCTS = [
  ['tin', 'Premium HD+ Tin', tin],
  ['glass', 'Screen Protector', () => glass()],
  ['ptin', 'Privacy Tin', privacyTin],
  ['pglass', 'Privacy Glass', privacyGlass],
  ['inside', 'Privacy · Inside', privacyInside],
  ['hdinside', 'HD+ · Inside', hdInside],
  ['hdpouch', 'HD+ Pouch', hdPouch],
  ['envelope', 'Envelope', envelope],
  ['kit', 'Install Kit', kit],
  ['pouch', 'Welcome Pouch', pouch],
  ['lensbox', 'Lens Shield Box', lensBox],
  ['tray', 'Lens Tray + Rings', tray],
  ['rings', 'Lens Rings ×3', rings],
  ['card', 'Welcome Card', card],
];
export { load, face, slab, roundRect, shapeFromPts, tinBase, tinLid, cardPad, center, TW, TH, BASE_H, LID_H };
