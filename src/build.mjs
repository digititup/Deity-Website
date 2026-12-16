// Builds every page of the Deity site into ../public from shared templates + public/assets/js/data.js.
// Run: npm run build   (no dependencies, Node 18+)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PRODUCTS, MODELS, CONTACT, waLink, orderText } from '../public/assets/js/data.js';
import { SYMBOLS, icon, wordmark, lockup, writeBrandFiles } from './brand.mjs';

const OUT = fileURLToPath(new URL('../public/', import.meta.url));
const V = Date.now().toString(36); // cache-buster for css/js
const ne = '<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4"/></svg>';
const WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.2A9.8 9.8 0 0 0 3.6 17l-1.4 4.8 4.9-1.3A9.8 9.8 0 1 0 12 2.2Zm0 17.9c-1.5 0-3-.4-4.2-1.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1Z"/><path d="M16.5 14c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1-1.4-.6-2.5-1.5-3.3-2.9-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"/></svg>';
// chamfered "tempered glass" buttons: btn = frosted glass with a gold edge, btn-wa = molten gold with a WhatsApp badge
const btn = (href, text, cls = '', attrs = '') => `<a class="btn ${cls}" href="${href}"${attrs}><span>${text}</span><i>${ne}</i></a>`;
const ext = ' target="_blank" rel="noopener"';
const waBtn = (text, label = 'Order on WhatsApp', cls = '') => `<a class="btn btn-wa ${cls}" href="${waLink(text)}"${ext}><b>${WA}</b><span>${label}</span></a>`;
const orderBtn = (slug = '', cls = '') => waBtn(slug ? orderText(PRODUCTS[slug].full) : undefined, 'Order on WhatsApp', cls);
// the closing line
const ctaLine = cls => `<h2 class="cta-line ${cls || ''}"><span class="en">Born in Fire,<br><em>Built to Last.</em></span></h2>`;
const pad = n => String(n).padStart(2, '0');

const NAV = [['hd-plus.html', 'HD+'], ['privacy.html', 'Privacy'], ['lens-shield.html', 'Lens Shield'], ['availability.html', 'Availability'], ['locations.html', 'Locations']];
const COORDS = 'Kathmandu, Nepal';

function page({ file, title, desc, body, scripts = [], loader = false, three = false, corners = false, bodyClass = '' }) {
  const nav = NAV.map(([h, l]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#060606">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="assets/img/og.jpg">
<link rel="icon" href="favicon.ico" sizes="48x48">
<link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="assets/img/favicon-32.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="manifest" href="site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@200;300;400;500;600&family=Geist+Mono:wght@400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/style.css?v=${V}">
${three ? `<script type="importmap">{"imports":{"three":"./assets/js/vendor/three/three.module.js","three/addons/":"./assets/js/vendor/three/addons/"}}</script>
<link rel="modulepreload" href="assets/js/vendor/three/three.module.js">` : ''}
</head>
<body class="${bodyClass}">
${SYMBOLS}
${loader ? `<div class="loader" aria-hidden="true"><div class="loader-in">${lockup('lockup')}<div class="loader-row"><div class="loader-bar"><i></i></div><span class="loader-pct">0%</span></div></div><span class="mono foot">Born in fire, built to last</span></div>` : ''}
<header class="hud">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="Deity home">${icon('icon-nav')}${wordmark('wm-nav')}</a>
    <nav aria-label="Main">${nav}</nav>
    <div class="meta">
      <span class="mono live coords">${COORDS}</span>
      ${orderBtn('', 'sm')}
      <button class="menu-btn" type="button" aria-expanded="false" aria-label="Open menu"><span class="mb-t">Menu</span><span class="burger" aria-hidden="true"><i></i><i></i></span></button>
    </div>
  </div>
</header>
<div class="menu" aria-hidden="true">
  <div class="wrap menu-in">
    <nav class="menu-list" aria-label="Menu"><a class="m" href="index.html"><span class="m-n">01</span><span class="m-t">Home<small>Start here</small></span><svg class="m-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="m" href="hd-plus.html"><span class="m-n">02</span><span class="m-t">Premium HD+<small>Clear tempered glass · 9H</small></span><svg class="m-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="m" href="privacy.html"><span class="m-n">03</span><span class="m-t">Premium Privacy<small>Anti-peeping glass · 9H</small></span><svg class="m-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="m" href="lens-shield.html"><span class="m-n">04</span><span class="m-t">Lens Shield<small>Camera lens protection</small></span><svg class="m-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="m" href="availability.html"><span class="m-n">05</span><span class="m-t">Availability<small>Find your phone model</small></span><svg class="m-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a><a class="m" href="locations.html"><span class="m-n">06</span><span class="m-t">Locations<small>Shops across Nepal</small></span><svg class="m-a" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a></nav>
    <div class="menu-side">
      <span class="label">Order</span>
      <p>Pick your product and phone model, then send it on WhatsApp. We reply fast.</p>
      ${orderBtn()}
      <ul class="menu-contact">
        <li><span class="mono">WhatsApp</span><a href="${waLink('Namaste Deity!')}"${ext}>${CONTACT.whatsappDisplay}</a></li>
        <li><span class="mono">Instagram</span><a href="https://instagram.com/${CONTACT.instagram}" target="_blank" rel="noopener">@${CONTACT.instagram}</a></li>
        <li><span class="mono">Based in</span><span>Kathmandu, Nepal</span></li>
      </ul>
    </div>
  </div>
</div>
${corners ? '<div class="corners" aria-hidden="true"><i></i><i></i><i></i><i></i></div>' : ''}
${body}
<footer class="footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a href="index.html" aria-label="Deity home">${lockup('lockup')}</a>
        <p>Premium tempered glass and lens shields. Mahaboudha, Kathmandu.</p>
      </div>
      <div><h5 class="mono">Products</h5><ul><li><a href="hd-plus.html">Premium HD+</a></li><li><a href="privacy.html">Premium Privacy</a></li><li><a href="lens-shield.html">Lens Shield</a></li></ul></div>
      <div><h5 class="mono">Find Deity</h5><ul><li><a href="availability.html">Availability by model</a></li><li><a href="locations.html">Locations</a></li><li><a href="${waLink()}"${ext}>Order on WhatsApp</a></li></ul></div>
      <div><h5 class="mono">Contact</h5><ul><li><a href="${waLink('Namaste Deity!')}"${ext}>WhatsApp ${CONTACT.whatsappDisplay}</a></li><li><a href="https://instagram.com/${CONTACT.instagram}" target="_blank" rel="noopener">Instagram @${CONTACT.instagram}</a></li><li><span class="muted">${CONTACT.address}</span></li></ul></div>
    </div>
    ${wordmark('foot-word')}
    <div class="foot-bottom"><span class="mono">© <span data-year></span> Deity</span><span class="mono">${COORDS}</span><span class="mono">Born in fire, built to last</span></div>
  </div>
</footer>
<script type="module" src="assets/js/site.js?v=${V}"></script>
${scripts.map(s => `<script type="module" src="assets/js/${s}?v=${V}"></script>`).join('\n')}
</body>
</html>
`;
  writeFileSync(OUT + file, html);
  console.log('built', file);
}

writeBrandFiles();

const P = PRODUCTS;
const order = ['hd-plus', 'privacy', 'lens-shield'];
const chips = { 'hd-plus': ['9H', 'AR + AF', '99% HD', 'ESD'], privacy: ['Anti-peeping', '9H', 'AR + AF', 'ESD'], 'lens-shield': ['0.3 mm', '99.9% clear', 'Ring bezel', 'Case friendly'] };
const short = { 'hd-plus': '9H · AR + AF · 99% clarity', privacy: 'Anti-peeping · 9H · AR + AF', 'lens-shield': '0.3 mm glass · 99.9% clarity' };
const chipRow = slug => `<div class="chips">${chips[slug].map(c => `<span>${c}</span>`).join('')}</div>`;

/* ─────────────────────────────── HOME ─────────────────────────────── */
// flight: s counts screens of scroll (hero = 0–1). Stations: HD+ 1.25–2.15, Privacy 2.4–3.3, Lens 3.55–4.45, line-up 4.85+
const FLIGHT_END = 5.7;
const stations = order.map((slug, i) => [[1.05, 2.28, 3.43][i], [2.28, 3.43, 4.62][i], slug]);
page({
  file: 'index.html', loader: true, three: true, corners: true, scripts: ['home.js'], bodyClass: 'home',
  title: 'Deity · Premium Tempered Glass & Lens Shields · Nepal',
  desc: 'Deity Premium HD+ and Privacy tempered glass and Lens Shield camera protectors. 9H, AR + AF, 99% clarity. Born in fire, built to last.',
  body: `
<div id="stage" aria-hidden="true"></div>
<nav class="chapter-index" aria-label="Products">${stations.map(([a, b, slug], i) => `<a href="#flight" data-s="${(a + b) / 2 + .1}"><span>${pad(i + 1)} ${P[slug].name}</span><i></i></a>`).join('')}<a href="#flight" data-s="${FLIGHT_END - .3}"><span>04 Deity</span><i></i></a></nav>
<main>
  <section class="hero" id="top">
    <div class="screen">
      <div class="hero-top fade-up"><span class="mono live">${COORDS}</span><span class="mono">HD+ · Privacy · Lens Shield</span></div>
      <div></div>
      <div class="hero-foot">
        <div class="hero-title">
          <span class="label hero-kicker">HD+ · Privacy · Lens Shield</span>
          <h1 class="np-h1 en-h1"><span class="ln"><span class="in">Born in Fire,</span></span><span class="ln"><span class="in">Built to Last.</span></span></h1>
          <p class="hero-lead fade-up d2">Premium tempered glass and lens shields for flagship phones.</p>
        </div>
        <div class="hero-side fade-up d3">
          <div class="btn-row">${orderBtn()}${btn('#flight', 'Explore', '', ' data-go="1.7"')}</div>
          <span class="scroll-hint mono"><i></i>Scroll to fly</span>
        </div>
      </div>
    </div>
  </section>

  <section class="story" id="flight" style="height:${Math.round(FLIGHT_END * 100)}vh" data-end="${FLIGHT_END}" aria-label="The range">
    <div class="pin">
      ${stations.map(([a, b, slug], i) => `<div class="scene screen station" data-a="${a}" data-b="${b}">
        <div class="copy">
          <span class="idx"><b>${pad(i + 1)}</b>/03</span>
          <h2 class="st-name">${P[slug].name.replace(/(HD\+|Privacy|Shield)$/, '<em>$1</em>')}</h2>
          ${chipRow(slug)}
          <div class="btn-row">${btn(P[slug].page, 'Explore')}${orderBtn(slug)}</div>
        </div>
      </div>`).join('\n      ')}
      <div class="scene screen finale" data-a="4.62" data-b="99">
        <div class="copy">${ctaLine()}
          <div class="btn-row">${orderBtn()}${btn('availability.html', 'Check your model')}</div></div>
      </div>
    </div>
  </section>

  <section class="section" id="numbers">
    <div class="wrap">
      <div class="head reveal"><span class="label">Specification</span><h2 class="h2">On every pack.</h2></div>
      <div class="stats reveal d1">
        <div class="stat"><b>9H</b><span class="mono">Surface hardness</span></div>
        <div class="stat"><b>99%</b><span class="mono">HD clarity</span></div>
        <div class="stat"><b>0.3<small style="font-size:.4em;letter-spacing:0"> mm</small></b><span class="mono">Lens glass</span></div>
        <div class="stat"><b>99.9%</b><span class="mono">Lens clarity</span></div>
      </div>
    </div>
  </section>

  <section class="section" id="range-list">
    <div class="wrap">
      <div class="head reveal"><span class="label">Explore</span><h2 class="h2">The range.</h2>${orderBtn()}</div>
      <div class="rows">
        ${order.map((s, i) => `<a class="row reveal" href="${P[s].page}"><span class="n">${pad(i + 1)}</span><h3>${P[s].name}</h3><p>${short[s]}. Unboxing and installation on the page.</p><span class="arr">${ne}</span></a>`).join('')}
        <a class="row reveal" href="availability.html"><span class="n">04</span><h3>Availability</h3><p>Made for flagships and foldables only: iPhone Pro and Duo, Galaxy S Ultra, Z Fold and Flip, Pixel Pro and more.</p><span class="arr">${ne}</span></a>
        <a class="row reveal" href="locations.html"><span class="n">05</span><h3>Locations</h3><p>Deity stockists across Nepal, and the wholesale counter in Mahaboudha.</p><span class="arr">${ne}</span></a>
        <a class="row reveal" href="${waLink('Namaste Deity! I run a mobile shop and want wholesale rates.')}"${ext}><span class="n">06</span><h3>Wholesale</h3><p>Mobile shops: rates and stock on WhatsApp, ${CONTACT.whatsappDisplay}.</p><span class="arr">${ne}</span></a>
      </div>
    </div>
  </section>
</main>`,
});

/* ─────────────────────────────── PRODUCT PAGES ─────────────────────────────── */
const giantWord = { 'hd-plus': 'HD+', privacy: 'PRIVACY', 'lens-shield': 'LENS' };
// story captions: [from, to, kicker, title, line]
const TIN_STEPS = slug => [
  [0, .78, 'Unbox · 01', 'The tin', 'Matte black metal, gold emblem, foam inside.'],
  [.78, 1.62, 'Unbox · 02', 'Lift the lid', 'It opens on a hinge, like a jewellery box.'],
  [1.62, 2.42, 'Unbox · 03', 'Welcome card', 'Sits on its own foam pad, on top.'],
  [2.42, 3.22, 'Unbox · 04', 'The envelope', 'Held in the lid. Everything else is inside it.'],
  [3.22, 4.02, 'Unbox · 05', 'Kit + pouch', 'Wet wipe, cloth and dust sticker. Welcome pouch.'],
  [4.02, 4.88, 'Unbox · 06', slug === 'privacy' ? 'The privacy glass' : 'The glass', slug === 'privacy' ? '9H tempered glass with an anti-peeping filter.' : '9H tempered glass with AR + AF coating.'],
  [4.88, 5.66, 'Install · 01', 'Wipe the screen', 'Use the wet wipe to remove oil and smudges.'],
  [5.66, 6.0, 'Install · 02', 'Dry it', 'Polish with the microfibre cloth.'],
  [6.0, 6.76, 'Install · 03', 'Lift the dust', 'Dab any specks with the dust sticker.'],
  [6.76, 7.62, 'Install · 04', 'Peel the back film', 'Hold the glass by its edges. Don’t touch the sticky side.'],
  [7.62, 8.5, 'Install · 05', 'Align and lay it down', 'Line up the speaker and edges, then let it drop flat.'],
  [8.5, 9.4, 'Install · 06', 'Press from the centre', 'The adhesive spreads out on its own. Push any bubbles to the edge.'],
  [9.4, 10.4, 'Install · 07', 'Peel the top film', 'Done. Clean, clear and protected.'],
  ...(slug === 'privacy'
    ? [[10.4, 10.95, 'Installed', 'Clear to you', 'Sharp and bright, head-on.'], [10.95, 99, 'Installed', 'Dark to them', 'Tilt it: from the side, the screen goes black.']]
    : [[10.4, 99, 'Installed', 'Ready', 'Bubble-free, with 99% clarity.']]),
];
const LENS_STEPS = [
  [0, .82, 'Unbox · 01', 'The box', 'A slim retail box with a hang tab.'],
  [.82, 1.62, 'Unbox · 02', 'Slide the drawer', 'It slides out of the open end.'],
  [1.62, 2.55, 'Unbox · 03', 'Three rings, one tray', 'Each ring sits in its own place, ready to lift.'],
  [2.55, 3.62, 'Install · 01', 'Clean the lenses', 'Wipe each camera lens until it is spotless.'],
  [3.62, 4.68, 'Install · 02', 'Lift a ring', 'Take it off the tray by its metal bezel.'],
  [4.68, 5.7, 'Install · 03', 'Line up and press', 'Centre it over the lens and press until it seats.'],
  [5.7, 99, 'Installed', 'Every lens covered', '0.3 mm glass, 99.9% clarity. Works with your case.'],
];
const STORY = { 'hd-plus': { end: 11.2, install: 4.88 }, privacy: { end: 12.2, install: 4.88 }, 'lens-shield': { end: 6.9, install: 2.55 } };

order.forEach((slug, idx) => {
  const p = P[slug];
  const models = MODELS.filter(m => m.stock[slug]);
  const others = order.filter(o => o !== slug);
  const st = STORY[slug], steps = slug === 'lens-shield' ? LENS_STEPS : TIN_STEPS(slug);
  const nInstall = steps.filter(x => /^Install ·/.test(x[2])).length;
  page({
    file: p.page, three: true, corners: true, scripts: ['viewer.js', 'product-story.js'],
    title: `${p.full} · Deity`, desc: `${p.full}: ${p.blurb}`,
    body: `
<main>
  <section class="p-hero">
    <div class="p-halo" aria-hidden="true"></div>
    <div class="p-giant" aria-hidden="true">${giantWord[slug]}</div>
    <div class="viewer" data-product="${slug}"><div class="viewer-load mono">Loading 3D</div></div>
    <div class="p-top fade-up"><span class="mono">Product ${pad(idx + 1)} / 03</span><span class="mono">[ Drag to rotate ]</span></div>
    <div class="p-copy">
      <div>
        <span class="label fade-up">${p.name}</span>
        <h1 class="np-h1 en-h1 p-np"><span class="ln"><span class="in">${p.hero[0]}</span></span><span class="ln"><span class="in">${p.hero[1]}</span></span></h1>
        ${chipRow(slug).replace('chips', 'chips fade-up d3')}
      </div>
      <div class="p-side fade-up d3">
        <div class="views" role="group" aria-label="3D view">${p.views.map(([v, l], i) => `<button type="button" data-view="${v}"${i ? '' : ' class="on"'}>${l}</button>`).join('')}</div>
        <div class="btn-row">${orderBtn(slug)}${btn('#story', 'Unbox it', '', ' data-jump')}</div>
      </div>
    </div>
  </section>

  <section class="pstory" id="story" data-product="${slug}" data-end="${st.end}" data-install="${st.install}" style="height:${Math.round(st.end * 100 + 100)}vh" aria-label="Unboxing and installation">
    <div class="pin">
      <div class="pstory-stage" aria-hidden="true"></div>
      <div class="pstory-hud">
        <div class="pstory-chap mono"><span class="on">Unbox</span><span>Install · ${nInstall} steps</span></div>
        <div class="pstory-bar"><i></i></div>
      </div>
      ${steps.map(([a, b, k, h, t]) => `<div class="pstep" data-a="${a}" data-b="${b}"><span class="mono">${k}</span><h3>${h}</h3><p>${t}</p></div>`).join('\n      ')}
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="head reveal"><span class="label">Why Deity</span><h2 class="h2">On the pack.</h2><p class="lead">${p.blurb}</p></div>
      <div class="rows">${p.features.map(([b, h, t], i) => `<div class="row reveal"><span class="n">${pad(i + 1)}</span><h3>${/[0-9+]/.test(b) ? `<b>${b}</b> ${h}` : h}</h3><p>${t}</p><span></span></div>`).join('')}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="head reveal"><span class="label">In the ${slug === 'lens-shield' ? 'box' : 'tin'}</span><h2 class="h2">What you get.</h2></div>
      <ul class="box-list reveal">${p.inBox.map((t, i) => `<li><span class="mono">${pad(i + 1)}</span><span>${t}</span></li>`).join('')}</ul>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="head reveal"><span class="label">Specification</span><h2 class="h2">The details.</h2></div>
      <div class="specs-grid reveal">${p.specs.map(([k, v]) => `<div class="spec"><span class="mono">${k}</span><div>${v}</div></div>`).join('')}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="head reveal"><span class="label">Compatible models</span><h2 class="h2">Tap your model<br>to <em>order.</em></h2>${btn(`availability.html?product=${slug}`, 'Search all models')}</div>
      <div class="models reveal">${models.map(m => `<a class="model" href="${waLink(orderText(p.full, `${m.brand} ${m.model}`))}"${ext}><span><small>${m.brand}</small>${m.model}</span><span class="go">WhatsApp</span><i class="dot ${m.stock[slug]}"></i></a>`).join('')}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="head reveal"><span class="label">Also in the range</span><h2 class="h2">The range.</h2></div>
      <div class="rows">${others.map(o => `<a class="row reveal" href="${P[o].page}"><span class="n">${pad(order.indexOf(o) + 1)}</span><h3>${P[o].name}</h3><p>${short[o]}</p><span class="arr">${ne}</span></a>`).join('')}</div>
    </div>
  </section>

  <section class="section cta">
    <div class="wrap reveal">
      ${ctaLine()}
      <div class="btn-row">${orderBtn(slug)}${btn('locations.html', 'Find a shop')}</div>
    </div>
  </section>
</main>
<div class="sticky-buy"><span class="mono"><b>${p.full}</b>${p.price ? ` · ${p.price}` : ''}</span>${orderBtn(slug, 'sm')}</div>`,
  });
});

/* ─────────────────────────────── AVAILABILITY ─────────────────────────────── */
const pageHead = (label, npLines, en, lead) => `<section class="page-head"><div class="wrap">
    <span class="label fade-up">${label}</span>
    <h1 class="h1 fade-up d1">${npLines}</h1>
    <p class="lead fade-up d2">${lead}</p>
  </div></section>`;

page({
  file: 'availability.html', scripts: ['availability.js'],
  title: 'Availability by phone model · Deity', desc: 'Check which phone models Deity Premium HD+, Privacy glass and Lens Shield are available for.',
  body: `
<main>
  ${pageHead('Availability', 'Is your phone<br><em>covered?</em>', '', 'Deity is made for flagship and foldable phones of top brands only: iPhone Pro and Duo, Galaxy S Ultra, Galaxy Z Fold and Flip, Pixel Pro and more. Pick a product, find your model and tap it to order on WhatsApp.')}
  <section class="showcase" aria-label="Flagship phones Deity fits">
    <div class="wrap">
      <div class="phones"><button type="button" class="ph" data-q="iPhone 17 Pro"><span class="ph-img"><img src="assets/img/phones/iphone-17-pro-max.webp" alt="iPhone 17 Pro Max" width="476" height="1000" loading="lazy" decoding="async"></span><span class="mono">Apple</span><b>iPhone 17 Pro Max</b></button><button type="button" class="ph" data-q="Galaxy S"><span class="ph-img"><img src="assets/img/phones/galaxy-s-ultra.webp" alt="Galaxy S Ultra" width="476" height="1000" loading="lazy" decoding="async"></span><span class="mono">Samsung</span><b>Galaxy S Ultra</b></button><button type="button" class="ph" data-q="Z Fold"><span class="ph-img"><img src="assets/img/phones/galaxy-z-fold7.webp" alt="Galaxy Z Fold7" width="476" height="1000" loading="lazy" decoding="async"></span><span class="mono">Samsung</span><b>Galaxy Z Fold7</b></button><button type="button" class="ph" data-q="Pixel 10 Pro"><span class="ph-img"><img src="assets/img/phones/pixel-10-pro.webp" alt="Pixel 10 Pro" width="476" height="1000" loading="lazy" decoding="async"></span><span class="mono">Google</span><b>Pixel 10 Pro</b></button></div>
      <p class="credit mono">Photos via Wikimedia Commons: Ahmad Ali Karim (CC0), PantheraLeo1359531 (CC BY 4.0), Megapro17 (CC0), Mliu92 (CC BY-SA 4.0). Backgrounds removed.</p>
    </div>
  </section>
  <section class="section tight" style="padding-top:0">
    <div class="wrap">
      <div class="toolbar">
        <div class="tabs" role="tablist">${order.map(s => `<button type="button" data-p="${s}">${P[s].name}</button>`).join('')}</div>
        <label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" type="search" placeholder="Search iPhone Duo, Galaxy Z Fold8…" autocomplete="off" aria-label="Search phone model"></label>
        <div class="legend mono"><span><i class="dot in"></i>In stock</span><span><i class="dot low"></i>Few left</span><span><i class="dot soon"></i>Soon</span></div>
      </div>
      <div id="avail-grid" class="avail-grid" aria-live="polite"></div>
      <p class="note muted">Model not listed? <a href="${waLink('Namaste Deity! Is my phone model available? My phone is: ')}"${ext}>Ask us on WhatsApp</a>. New models are added as they launch.</p>
    </div>
  </section>
  <section class="section cta"><div class="wrap reveal">${ctaLine()}<div class="btn-row">${orderBtn()}${btn('locations.html', 'Find a shop')}</div></div></section>
</main>`,
});

/* ─────────────────────────────── LOCATIONS ─────────────────────────────── */
page({
  file: 'locations.html', scripts: ['locations.js'],
  title: 'Where to buy Deity · Locations across Nepal', desc: 'Find Deity tempered glass and Lens Shield at mobile shops across Nepal, or buy wholesale from Mahaboudha, Kathmandu.',
  body: `
<main>
  ${pageHead('Locations', 'Find Deity<br><em>near you.</em>', '', 'Pick a city on the map to see Deity stockists.')}
  <section class="section tight" style="padding-top:0">
    <div class="wrap loc-layout">
      <div class="map-wrap reveal"><div class="mono"><span>Nepal · Stockists</span><span>${COORDS}</span></div><svg id="map" role="img" aria-label="Map of Deity locations in Nepal"></svg></div>
      <div id="city-list" class="city-list"></div>
    </div>
  </section>
  <section class="section">
    <div class="wrap split">
      <div class="reveal"><span class="label">Wholesale</span><p class="quote">Deity <em>Wholesale</em></p>
        <div class="btn-row" style="margin-top:40px">${waBtn('Namaste Deity! I want to stock Deity in my shop.', 'Wholesale on WhatsApp')}</div></div>
      <div class="points reveal d2">
        <div><span class="mono">HQ</span><span><h4>Deity Wholesale</h4><p>${CONTACT.address}</p></span></div>
        <div><span class="mono">WA</span><span><h4>${CONTACT.whatsappDisplay}</h4><p>Rates, stock and new models.</p></span></div>
        <div><span class="mono">IG</span><span><h4>@${CONTACT.instagram}</h4><p>Launches and restocks.</p></span></div>
      </div>
    </div>
  </section>
</main>`,
});

/* ─────────────────────────────── 404 ─────────────────────────────── */
page({
  file: '404.html', title: 'Page not found · Deity', desc: 'This page does not exist.',
  body: `<main><section class="section cta" style="min-height:100vh;display:grid;place-items:center"><div class="wrap">${lockup('cta-lockup')}<span class="mono">Error 404</span><h1 class="h1">Page<br><em>not found.</em></h1><div class="btn-row">${btn('index.html', 'Back home')}</div></div></section></main>`,
});
