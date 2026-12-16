// Builds every page of the Deity site into ../public from shared templates + public/assets/js/data.js.
// Run: npm run build   (no dependencies, Node 18+)
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PRODUCTS, MODELS, CONTACT } from '../public/assets/js/data.js';

const OUT = fileURLToPath(new URL('../public/', import.meta.url));
const V = Date.now().toString(36); // cache-buster for css/js
const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const wa = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.2-.2-.5-.3Z"/></svg>';
const orderBtn = (p = '', cls = '') => `<a class="btn btn-gold ${cls}" href="order.html${p ? `?product=${p}` : ''}">Order on website ${arrow}</a>`;
const waLink = (text = 'Hi Deity!') => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;

const NAV = [['index.html', 'Home'], ['hd-plus.html', 'Premium HD+'], ['privacy.html', 'Privacy'], ['lens-shield.html', 'Lens Shield'], ['availability.html', 'Availability'], ['locations.html', 'Locations']];

function page({ file, title, desc, body, scripts = [], loader = false, three = false, bodyClass = '' }) {
  const nav = NAV.map(([h, l]) => `<a href="${h}"${h === file ? ' aria-current="page"' : ''}>${l}</a>`).join('');
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="theme-color" content="#050505">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:type" content="website">
<meta property="og:image" content="assets/img/og.jpg">
<link rel="icon" type="image/png" href="assets/img/favicon.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="preload" href="assets/fonts/Cinzel.ttf" as="font" type="font/ttf" crossorigin>
<link rel="stylesheet" href="assets/css/style.css?v=${V}">
${three ? `<script type="importmap">{"imports":{"three":"./assets/js/vendor/three/three.module.js","three/addons/":"./assets/js/vendor/three/addons/"}}</script>
<link rel="modulepreload" href="assets/js/vendor/three/three.module.js">` : ''}
</head>
<body class="${bodyClass}">
${loader ? `<div class="loader" aria-hidden="true"><div class="loader-in"><img src="assets/img/icon.webp" alt=""><div class="loader-bar"><i></i></div><small>Forging</small></div></div>` : ''}
<header class="nav">
  <div class="wrap">
    <a class="brand" href="index.html" aria-label="Deity home"><img src="assets/img/icon.webp" alt="" width="26" height="26">DEITY</a>
    <nav class="nav-links" aria-label="Main">${nav}</nav>
    ${orderBtn('', 'btn-sm nav-order')}
    <button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span></button>
  </div>
</header>
<div class="mobile-menu">${NAV.map(([h, l]) => `<a class="m" href="${h}">${l}</a>`).join('')}${orderBtn()}</div>
${body}
<footer class="footer">
  <div class="wrap">
    <div class="foot-grid">
      <div class="foot-brand">
        <a class="brand" href="index.html"><img src="assets/img/icon.webp" alt="" width="26" height="26">DEITY</a>
        <p>Born in fire, built to last. Premium tempered glass and camera protection, from Mahaboudha, Kathmandu.</p>
      </div>
      <div><h5>Products</h5><ul><li><a href="hd-plus.html">Premium HD+</a></li><li><a href="privacy.html">Premium Privacy</a></li><li><a href="lens-shield.html">Lens Shield</a></li></ul></div>
      <div><h5>Find Deity</h5><ul><li><a href="availability.html">Availability by model</a></li><li><a href="locations.html">Locations</a></li><li><a href="order.html">Order on website</a></li></ul></div>
      <div><h5>Contact</h5><ul><li><a href="${waLink()}" target="_blank" rel="noopener">WhatsApp ${CONTACT.whatsappDisplay}</a></li><li><a href="https://instagram.com/${CONTACT.instagram}" target="_blank" rel="noopener">Instagram @${CONTACT.instagram}</a></li><li><span class="muted">${CONTACT.address}</span></li></ul></div>
    </div>
    <div class="big-word" aria-hidden="true">DEITY</div>
    <div class="foot-bottom"><span>© <span data-year></span> Deity. All rights reserved.</span><span>Najik ko mobile pasal ma sodhnus — Deity cha?</span></div>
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

/* ─────────────────────────────── HOME ─────────────────────────────── */
const P = PRODUCTS;
const steps = [
  [1.0, 1.95, '01 · The tin', 'Matte black.<br><span class="gold">Gold emblem.</span>', 'A foam-lined metal tin that hangs on any display hook, and looks as premium as the phone it protects.'],
  [1.95, 2.8, '02 · Welcome', 'Welcome to the <span class="gold">Deity family.</span>', 'Every pack opens with a welcome card, resting on its own foam pad.'],
  [2.8, 4.0, '03 · The glass', '9H glass.<br><span class="gold">AR + AF.</span>', 'Anti-reflection for bright sunlight, anti-fingerprint for a clean screen, and 99% HD clarity with true colours.'],
  [4.0, 4.85, '04 · In the tin', 'Everything to <span class="gold">install it right.</span>', '', ['Tempered glass on its retail card', 'Installation kit: wipe, cloth, dust sticker', 'Welcome pouch', 'Welcome card']],
  [4.85, 6.0, '05 · Deity', 'Born in fire,<br><span class="gold">built to last.</span>', 'The guardian your phone deserves.', null, true],
];
const callouts = [['l', '-40,50,0', '9H', 'Hardness', 'Keys, coins, everyday wear'], ['r', '40,50,0', 'AR+AF', 'Dual coating', 'Sun-readable, smudge-free'], ['l', '-40,-50,0', '99%', 'HD clarity', 'True colours'], ['r', '40,-50,0', 'ESD', 'Antistatic', 'Dust doesn’t cling']];
const rangeLabels = [['hd-plus', 'Premium HD+', 'Crystal-clear tempered glass'], ['privacy', 'Premium Privacy', 'Clear to you, dark to others'], ['lens-shield', 'Lens Shield', 'Tempered-glass lens rings']];

page({
  file: 'index.html', loader: true, three: true, scripts: ['home.js'],
  title: 'Deity · Premium Tempered Glass & Lens Protection · Nepal',
  desc: 'Deity Premium HD+ and Privacy tempered glass and Lens Shield camera protectors. 9H, AR + AF, 99% clarity. Born in fire, built to last.',
  body: `
<div id="stage" aria-hidden="true"></div>
<div class="vignette" aria-hidden="true"></div>
<main>
  <section class="hero">
    <div class="wrap">
      <div class="hero-copy">
        <span class="eyebrow fade-up">Premium tempered glass · Nepal</span>
        <h1 class="display"><span class="line"><span>Born in fire,</span></span><span class="line"><span class="gold">built to last.</span></span></h1>
        <p class="lead fade-up d1">The guardian your phone deserves. Premium HD+ and Privacy tempered glass, and Lens Shield camera protectors, in Deity’s signature matte black tin.</p>
        <div class="btn-row fade-up d2">${orderBtn()}<a class="btn" href="#explore">Explore the range</a></div>
        <div class="stats fade-up d3">
          <div class="stat"><b>9H</b><span>Hardness</span></div><div class="stat"><b>AR+AF</b><span>Dual coating</span></div>
          <div class="stat"><b>99%</b><span>HD clarity</span></div><div class="stat"><b>ESD</b><span>Antistatic</span></div>
        </div>
      </div>
    </div>
    <div class="scroll-cue fade-up d4"><i></i>Scroll to unbox</div>
  </section>

  <section id="unbox" class="chapter" style="height:600vh" aria-label="Unboxing">
    <div class="pin">
      <div class="steps">
        ${steps.map(([a, b, num, h, p, list, cta]) => `<div class="step" data-a="${a}" data-b="${b}">
          <span class="num">${num}</span><h2 class="display">${h}</h2>${p ? `<p>${p}</p>` : ''}
          ${list ? `<ul class="step-list">${list.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}
          ${cta ? `<div class="btn-row">${orderBtn('hd-plus')}<a class="btn" href="hd-plus.html">View Premium HD+</a></div>` : ''}
        </div>`).join('')}
      </div>
      <div class="progress-rail" aria-hidden="true">${steps.map(() => '<i><b></b></i>').join('')}</div>
      ${callouts.map(([side, anchor, b, t, s]) => `<div class="callout ${side}" data-anchor="${anchor}"><b>${b}</b><span><strong>${t}</strong>${s}</span></div>`).join('')}
    </div>
  </section>

  <section id="range" class="chapter" style="height:300vh" aria-label="The range">
    <div class="pin">
      <div class="range-title"><span class="eyebrow">The range</span><h2 class="display">Three lines. <span class="gold">One standard.</span></h2></div>
      <div class="range-labels">${rangeLabels.map(([s, n, d]) => `<div class="range-label"><h3>${n}</h3><p>${d}</p><a href="${s}.html">Explore ${arrow.replace('<svg', '<svg width="14" height="14"')}</a></div>`).join('')}</div>
    </div>
  </section>

  <section class="section glow-top" id="explore">
    <div class="wrap">
      <div class="section-head reveal">
        <div><span class="eyebrow">Explore</span><h2 class="display">Choose your <span class="gold">guardian.</span></h2></div>
        <p class="lead">Real tempered glass, honest specifications, and packaging that looks as premium as the phone it protects.</p>
      </div>
      <div class="bento">
        <a class="card c-hd reveal" href="hd-plus.html"><div class="halo"></div>
          <span class="tag">Product 01</span><h3>Premium HD+<br>Tempered Glass</h3><p>${P['hd-plus'].blurb}</p>
          <div class="chips-mini"><span class="on">9H</span><span class="on">AR + AF</span><span>99% clarity</span><span>ESD</span></div>
          <img class="pack" src="${P['hd-plus'].pack}" alt="Deity Premium HD+ tin" loading="lazy">
          <span class="go"><i>${arrow}</i>Explore Premium HD+</span></a>
        <a class="card c-pv reveal d1" href="privacy.html"><div class="halo"></div>
          <span class="tag">Product 02</span><h3>Premium Privacy<br>Tempered Glass</h3><p>${P.privacy.blurb}</p>
          <div class="chips-mini"><span class="on">Anti-peeping</span><span class="on">9H</span><span>AR + AF</span><span>ESD</span></div>
          <img class="pack" src="${P.privacy.pack}" alt="Deity Premium Privacy tin" loading="lazy">
          <span class="go"><i>${arrow}</i>Explore Privacy</span></a>
        <a class="card c-ls reveal" href="lens-shield.html"><div class="halo"></div>
          <span class="tag">Product 03</span><h3>Lens Shield</h3><p>Tempered-glass camera rings. 99.9% clear, case friendly.</p>
          <img class="pack" src="${P['lens-shield'].pack}" alt="Deity Lens Shield box" loading="lazy">
          <span class="go"><i>${arrow}</i>Explore Lens Shield</span></a>
        <a class="card c-av reveal d1" href="availability.html">
          <span class="tag">Availability</span><h3>Is your phone covered?</h3><p>Search ${MODELS.length}+ models across iPhone, Samsung, Xiaomi, Vivo, OPPO and more.</p>
          <div class="chips-mini">${MODELS.slice(0, 5).map(m => `<span>${m.model}</span>`).join('')}<span class="on">+ more</span></div>
          <span class="go"><i>${arrow}</i>Check availability</span></a>
        <a class="card c-lo reveal d2" href="locations.html">
          <span class="tag">Locations</span><h3>Find Deity near you</h3><p>Ask at your nearest mobile shop, or find a Deity stockist across Nepal.</p>
          <svg class="mini-map" viewBox="0 0 100 52" aria-hidden="true"><defs><pattern id="md" width="1.4" height="1.4" patternUnits="userSpaceOnUse"><circle cx=".7" cy=".7" r=".3" fill="rgba(245,197,24,.45)"/></pattern></defs><path id="mini-nepal" fill="url(#md)" stroke="rgba(245,197,24,.5)" stroke-width=".3"/></svg>
          <span class="go"><i>${arrow}</i>See locations</span></a>
      </div>
    </div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="marquee-track">${Array(2).fill(['9H hardness', 'AR + AF coating', '99% HD clarity', 'Anti-peeping privacy', 'ESD antistatic', '0.3 mm lens glass', 'Anti-shatter', 'Case friendly'].map(t => `<span>${t}</span>`).join('')).join('')}</div></div>

  <section class="section">
    <div class="wrap band">
      <div class="reveal">
        <span class="eyebrow">For retailers</span>
        <p class="quote display">“Najik ko mobile pasal ma sodhnus — <span class="gold">Deity cha?</span>”</p>
        <p class="lead">Our campaigns on Facebook, Instagram, TikTok and YouTube send customers to their nearest mobile shop asking for Deity by name.</p>
        <div class="btn-row" style="margin-top:30px"><a class="btn" href="${waLink('Hi Deity, I run a mobile shop and want wholesale rates.')}" target="_blank" rel="noopener">${wa} Wholesale on WhatsApp</a></div>
      </div>
      <div class="numbered reveal d2">
        <div><b>01</b><span><h4>Customers ask by name</h4><p>Every Deity video ends with one line that sends buyers to your counter.</p></span></div>
        <div><b>02</b><span><h4>Packaging that sells itself</h4><p>Matte black hanging tins and the Lens Shield box look premium on any hook.</p></span></div>
        <div><b>03</b><span><h4>Claims you can stand behind</h4><p>Every feature we advertise is printed on the pack: 9H, AR + AF, 99% clarity, anti-peeping, anti-shatter.</p></span></div>
      </div>
    </div>
  </section>

  <section class="section cta-final">
    <div class="wrap reveal">
      <img class="emblem" src="assets/img/icon.webp" alt="">
      <h2 class="display">Deity cha,<br><span class="gold">dar chaina.</span></h2>
      <p class="lead" style="margin:0 auto 34px">Order your glass online and we’ll confirm your model and delivery on WhatsApp.</p>
      <div class="btn-row">${orderBtn()}<a class="btn" href="availability.html">Check your model</a></div>
    </div>
  </section>
</main>
<script type="module">
  import { NEPAL } from './assets/js/data.js';
  const p = document.getElementById('mini-nepal'); const K = Math.cos(28.3 * Math.PI / 180);
  p.setAttribute('d', 'M' + NEPAL.map(([a, b]) => [((a - 79.9) / 8.45 * 100).toFixed(1), ((30.55 - b) / (8.45 * K) * 100).toFixed(1)].join(',')).join('L') + 'Z');
</script>`,
});

/* ─────────────────────────────── PRODUCT PAGES ─────────────────────────────── */
const brands = list => [...new Set(list.map(m => m.brand))];
const order = ['hd-plus', 'privacy', 'lens-shield'];

const privacyDemo = `
  <section class="section">
    <div class="wrap privacy-demo">
      <div class="reveal">
        <span class="eyebrow">Try it</span>
        <h2 class="display" style="font-size:clamp(36px,4.6vw,68px);margin:16px 0 18px">Clear to you.<br><span class="gold">Dark to them.</span></h2>
        <p class="lead">The anti-peeping filter keeps the screen sharp head-on and turns it dark from the side, so the person next to you on the micro bus sees nothing.</p>
        <div class="angle-ctl"><label for="angle">Viewing angle <b id="angle-out">0°</b></label><input id="angle" type="range" min="-60" max="60" value="0" aria-label="Viewing angle"></div>
      </div>
      <div class="phone-stage reveal d2"><div class="phone"><div class="notch"></div><div class="screen">
        <div class="msg in">Did the payment go through?</div><div class="msg out">Yes, sending the code now</div><div class="msg in">OTP: 48 21 93</div>
        <div class="bank"><small>Available balance</small><b>Rs 1,24,560.00</b></div>
      </div></div></div>
    </div>
  </section>`;

order.forEach((slug, idx) => {
  const p = P[slug];
  const models = MODELS.filter(m => m.stock[slug]);
  const others = order.filter(o => o !== slug);
  const [first, ...rest] = p.full.split(' ');
  page({
    file: p.page, three: true, scripts: ['viewer.js', ...(slug === 'privacy' ? ['privacy-demo.js'] : [])],
    title: `${p.full} · Deity`, desc: `${p.full}: ${p.blurb}`,
    body: `
<main>
  <section class="p-hero">
    <div class="p-copy">
      <span class="eyebrow fade-up">Product 0${idx + 1}</span>
      <h1 class="display fade-up d1">${p.name.replace(/(HD\+|Privacy|Shield)/, '<span class="gold">$1</span>')}</h1>
      <p class="lead fade-up d2"><strong style="color:var(--text)">${p.tagline}</strong> ${p.blurb}</p>
      ${p.price ? `<p class="price fade-up d2">${p.price}</p>` : ''}
      <div class="btn-row fade-up d3">${orderBtn(slug)}<a class="btn" href="availability.html?product=${slug}">Check your model</a></div>
    </div>
    <div class="viewer fade-up d2" data-product="${slug}">
      <div class="viewer-load">Loading 3D</div>
      <div class="viewer-hint"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3M18 3v4h-4M6 21v-4h4"/></svg>Drag to rotate</div>
      <div class="viewer-ui">${p.views.map(([v, l], i) => `<button type="button" data-view="${v}"${i ? '' : ' class="on"'}>${l}</button>`).join('')}</div>
    </div>
  </section>

  <section class="section glow-top">
    <div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">Why Deity</span><h2 class="display">Every claim is <span class="gold">on the pack.</span></h2></div></div>
      <div class="feat-grid">${p.features.map(([b, h, t], i) => `<div class="feat reveal d${i % 5}"><b>${b}</b><h4>${h}</h4><p>${t}</p></div>`).join('')}</div>
    </div>
  </section>
  ${slug === 'privacy' ? privacyDemo : ''}
  <section class="section">
    <div class="wrap two-col">
      <div class="reveal"><span class="eyebrow">In the ${slug === 'lens-shield' ? 'box' : 'tin'}</span><h2 class="display" style="font-size:clamp(34px,4vw,58px);margin:16px 0 30px">What you get</h2>
        <ul class="inbox">${p.inBox.map(i => `<li>${i}</li>`).join('')}</ul></div>
      <div class="reveal d2"><span class="eyebrow">Specifications</span><h2 class="display" style="font-size:clamp(34px,4vw,58px);margin:16px 0 30px">The details</h2>
        <table class="specs"><tbody>${p.specs.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('')}</tbody></table></div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">Compatible models</span><h2 class="display">Made for <span class="gold">your phone.</span></h2></div>
        <a class="btn" href="availability.html?product=${slug}">Search all models ${arrow}</a></div>
      <div class="model-groups">${brands(models).map(b => `<div class="model-group reveal"><h4>${b}</h4><div class="chips">${models.filter(m => m.brand === b).map(m => `<a class="chip" href="order.html?product=${slug}&amp;model=${encodeURIComponent(m.model)}"><i class="dot ${m.stock[slug]}"></i>${m.model}</a>`).join('')}</div></div>`).join('')}</div>
    </div>
  </section>

  <section class="section">
    <div class="wrap">
      <div class="section-head reveal"><div><span class="eyebrow">Also in the range</span><h2 class="display">Complete the <span class="gold">armour.</span></h2></div></div>
      <div class="bento">${others.map((o, i) => `<a class="card c-${i ? 'pv' : 'hd'} reveal d${i}" href="${P[o].page}"><div class="halo"></div><span class="tag">${P[o].tagline}</span><h3>${P[o].full}</h3><p>${P[o].blurb}</p><img class="pack" src="${P[o].pack}" alt="" loading="lazy"><span class="go"><i>${arrow}</i>Explore ${P[o].name}</span></a>`).join('')}</div>
    </div>
  </section>

  <section class="section cta-final">
    <div class="wrap reveal"><img class="emblem" src="assets/img/icon.webp" alt="">
      <h2 class="display">${p.tagline.replace(/,\s|\.\s/, m => m + '<br>').replace(/<br>(.*)$/, '<br><span class="gold">$1</span>')}</h2>
      <div class="btn-row">${orderBtn(slug)}<a class="btn" href="locations.html">Find a shop</a></div></div>
  </section>
</main>
<div class="sticky-buy"><span>${p.full}${p.price ? `<small>${p.price}</small>` : ''}</span>${orderBtn(slug, 'btn-sm')}</div>`,
  });
});

/* ─────────────────────────────── AVAILABILITY ─────────────────────────────── */
page({
  file: 'availability.html', scripts: ['availability.js'],
  title: 'Availability by phone model · Deity', desc: 'Check which phone models Deity Premium HD+, Privacy glass and Lens Shield are available for.',
  body: `
<main>
  <section class="page-head"><div class="wrap">
    <span class="eyebrow fade-up">Availability</span>
    <h1 class="display fade-up d1">Is your phone <span class="gold">covered?</span></h1>
    <p class="lead fade-up d2">Pick a product and search your model. Tap any model to order it on the website.</p>
  </div></section>
  <section class="section tight" style="padding-top:0">
    <div class="wrap">
      <div class="toolbar">
        <div class="tabs" role="tablist">${order.map(s => `<button type="button" data-p="${s}">${P[s].name}</button>`).join('')}</div>
        <label class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" type="search" placeholder="Search iPhone 16 Pro, Galaxy S25…" autocomplete="off" aria-label="Search phone model"></label>
        <div class="legend"><span><i class="dot in"></i>In stock</span><span><i class="dot low"></i>Few left</span><span><i class="dot soon"></i>Coming soon</span></div>
      </div>
      <div id="avail-grid" class="avail-grid" aria-live="polite"></div>
      <p class="note">Model not listed? <a class="gold" href="${waLink('Hi Deity, is my phone model available?')}" target="_blank" rel="noopener">Ask us on WhatsApp</a>. New models are added as they launch.</p>
    </div>
  </section>
  <section class="section cta-final"><div class="wrap reveal"><h2 class="display">Found it?<br><span class="gold">Order now.</span></h2><div class="btn-row">${orderBtn()}<a class="btn" href="locations.html">Find a shop</a></div></div></section>
</main>`,
});

/* ─────────────────────────────── LOCATIONS ─────────────────────────────── */
page({
  file: 'locations.html', scripts: ['locations.js'],
  title: 'Where to buy Deity · Locations across Nepal', desc: 'Find Deity tempered glass and Lens Shield at mobile shops across Nepal, or buy wholesale from Mahaboudha, Kathmandu.',
  body: `
<main>
  <section class="page-head"><div class="wrap">
    <span class="eyebrow fade-up">Locations</span>
    <h1 class="display fade-up d1">Find Deity <span class="gold">near you.</span></h1>
    <p class="lead fade-up d2">Ask at your nearest mobile shop: “Deity cha?” Or pick a city on the map.</p>
  </div></section>
  <section class="section tight" style="padding-top:0">
    <div class="wrap loc-layout">
      <div class="map-wrap reveal"><svg id="map" role="img" aria-label="Map of Deity locations in Nepal"></svg></div>
      <div id="city-list" class="city-list"></div>
    </div>
  </section>
  <section class="section">
    <div class="wrap band">
      <div class="reveal"><span class="eyebrow">Wholesale</span><p class="quote display">Run a mobile shop? <span class="gold">Stock Deity.</span></p>
        <p class="lead">Wholesale rates and stock from Deity, Mahaboudha, Kathmandu.</p>
        <div class="btn-row" style="margin-top:30px"><a class="btn btn-gold" href="${waLink('Hi Deity, I want to stock Deity in my shop.')}" target="_blank" rel="noopener">${wa} WhatsApp ${CONTACT.whatsappDisplay}</a></div></div>
      <div class="numbered reveal d2">
        <div><b>HQ</b><span><h4>Deity Wholesale</h4><p>${CONTACT.address}</p></span></div>
        <div><b>IG</b><span><h4>@${CONTACT.instagram}</h4><p>New models, restocks and launches.</p></span></div>
      </div>
    </div>
  </section>
</main>`,
});

/* ─────────────────────────────── ORDER ─────────────────────────────── */
page({
  file: 'order.html', scripts: ['order.js'],
  title: 'Order on website · Deity', desc: 'Order Deity Premium HD+, Privacy tempered glass or Lens Shield online. We confirm your model and delivery on WhatsApp.',
  body: `
<main>
  <section class="page-head" style="padding-bottom:30px"><div class="wrap">
    <span class="eyebrow fade-up">Order on website</span>
    <h1 class="display fade-up d1" style="font-size:clamp(40px,6vw,88px)">Your guardian, <span class="gold">delivered.</span></h1>
    <p class="lead fade-up d2">Fill in your details and send. Your order opens in WhatsApp, and we confirm the price, your model and delivery there.</p>
  </div></section>
  <section class="section tight" style="padding-top:20px">
    <div class="wrap order-layout">
      <form id="order-form" class="form reveal" novalidate>
        <div class="field"><label>Product</label>
          <div class="product-pick">${order.map((s, i) => `<label><input type="radio" name="product" value="${s}"${i ? '' : ' checked'}><img src="${P[s].pack}" alt=""><span>${P[s].name}</span></label>`).join('')}</div></div>
        <div class="row">
          <div class="field"><label for="model">Phone model</label><select id="model" name="model" required></select></div>
          <div class="field"><label>Quantity</label><div class="qty"><button type="button" data-d="-1" aria-label="Less">−</button><input name="qty" value="1" inputmode="numeric" aria-label="Quantity" readonly><button type="button" data-d="1" aria-label="More">+</button></div></div>
        </div>
        <div class="field" id="other-wrap" hidden><label for="other">Your phone model</label><input id="other" name="other" placeholder="e.g. Honor X9c"></div>
        <div class="row">
          <div class="field"><label for="name">Full name</label><input id="name" name="name" autocomplete="name" required></div>
          <div class="field"><label for="phone">Mobile number</label><input id="phone" name="phone" type="tel" autocomplete="tel" placeholder="98XXXXXXXX" required></div>
        </div>
        <div class="row">
          <div class="field"><label for="city">City</label><input id="city" name="city" autocomplete="address-level2" placeholder="Kathmandu" required></div>
          <div class="field"><label for="address">Delivery address</label><input id="address" name="address" autocomplete="street-address" placeholder="Area, street, landmark" required></div>
        </div>
        <div class="field"><label for="notes">Notes (optional)</label><textarea id="notes" name="notes" placeholder="Colour, delivery time, anything else"></textarea></div>
        <button class="btn btn-gold" type="submit" style="justify-self:start">${wa} Send order on WhatsApp</button>
      </form>
      <aside class="summary reveal d2" aria-label="Order summary">
        <img id="sum-img" src="${P['hd-plus'].pack}" alt="">
        <dl><dt>Product</dt><dd id="sum-product">—</dd><dt>Model</dt><dd id="sum-model">—</dd><dt>Quantity</dt><dd id="sum-qty">1</dd><dt>City</dt><dd id="sum-city">—</dd><dt>Price</dt><dd id="sum-price">—</dd></dl>
        <button class="btn btn-gold" type="submit" form="order-form">Order on website ${arrow}</button>
        <p class="small-print">Cash on delivery. Nothing is charged on this website. Your order is sent to Deity (${CONTACT.whatsappDisplay}) on WhatsApp for confirmation.</p>
      </aside>
    </div>
  </section>
</main>
<div class="toast" role="status"></div>`,
});

/* ─────────────────────────────── 404 ─────────────────────────────── */
page({
  file: '404.html', title: 'Page not found · Deity', desc: 'This page does not exist.',
  body: `<main><section class="section cta-final" style="min-height:100vh;display:grid;place-items:center"><div class="wrap"><img class="emblem" src="assets/img/icon.webp" alt=""><h2 class="display">Lost?<br><span class="gold">Not your screen.</span></h2><div class="btn-row"><a class="btn btn-gold" href="index.html">Back home ${arrow}</a></div></div></section></main>`,
});
