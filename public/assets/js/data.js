// ─────────────────────────────────────────────────────────────────────────────
// DEITY · site data. Edit this one file to change products, phone models,
// stock and shop locations. Every page (and the order form) reads from here.
// After editing, run `npm run build` (only needed if product text changed:
// models, stock and locations are read live in the browser).
// ─────────────────────────────────────────────────────────────────────────────

export const CONTACT = {
  whatsapp: '9779709119677',            // wa.me number (977 + 9709119677)
  whatsappDisplay: '+977 970-9119677',
  instagram: 'deityprotectors',
  address: 'Mahaboudha, Kathmandu, Nepal',
};
// every "Order on WhatsApp" button opens a chat with this text typed out
export const waLink = (text = 'Namaste Deity! I want to order.') => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
export const orderText = (product, model) => `Namaste Deity! I want to order ${product}${model ? ` for ${model}` : ''}.${model ? '' : ' My phone model is: '}`;

export const PRODUCTS = {
  'hd-plus': {
    slug: 'hd-plus',
    page: 'hd-plus.html',
    name: 'Premium HD+',
    full: 'Premium HD+ Tempered Glass',
    hero: ['Strong,', 'and clear too.'], // hero title, two lines
    blurb: 'A crystal-clear screen protector with a 9H hardened surface and dual AR + AF coatings, packed in Deity’s signature matte black hanging tin.',
    pack: 'assets/tex/tin_top.webp',
    price: null, // e.g. 'Rs 1,200'. null = "price on WhatsApp"
    features: [
      ['9H', 'Hardness', 'Stands up to keys, coins and everyday wear.'],
      ['AR+AF', 'Dual coating', 'Anti-reflection for bright sunlight, anti-fingerprint for a clean screen.'],
      ['99%', 'HD clarity', 'A crystal-clear view with true colours.'],
      ['ESD', 'Antistatic, dustproof', 'Dust doesn’t cling to the glass.'],
      ['TIN', 'Premium metal tin', 'Matte black, gold emblem, foam-lined. Hangs on any display hook.'],
    ],
    specs: [
      ['Material', 'Tempered glass'],
      ['Hardness', '9H'],
      ['Coatings', 'AR anti-reflection + AF anti-fingerprint'],
      ['Clarity', '99%, HD'],
      ['Static', 'ESD antistatic, dustproof'],
      ['Packaging', 'Matte black hanging metal tin, foam tray'],
    ],
    inBox: ['Tempered glass on its retail card', 'Installation kit', 'Welcome pouch', 'Welcome card'],
    views: [['tin', 'The tin'], ['glass', 'The glass'], ['inside', 'Unboxed']],
  },
  privacy: {
    slug: 'privacy',
    page: 'privacy.html',
    name: 'Premium Privacy',
    full: 'Premium Privacy Tempered Glass',
    hero: ['Your screen,', 'for you only.'],
    blurb: 'All the toughness of Deity glass with an anti-peeping filter: clear to you, dark to anyone beside you. Packed in the matte black Premium Privacy tin.',
    pack: 'assets/tex/ptin_front.webp',
    price: null,
    features: [
      ['PRIVACY', 'Anti-peeping', 'Keeps your screen hidden from the people next to you.'],
      ['9H', 'Diamond tough', '9H scratch resistance with multi-layer shock absorption.'],
      ['AR+AF', 'Dual coating', 'Anti-reflection and anti-fingerprint. Smudge proof.'],
      ['99%', 'Clarity', 'A clear, sharp view from the front.'],
      ['ESD', 'Static shield', 'Anti-static protection that also keeps dust off.'],
    ],
    specs: [
      ['Material', 'Tempered glass, privacy filter'],
      ['Privacy', 'Anti-peeping'],
      ['Hardness', '9H, multi-layer shock absorption'],
      ['Coatings', 'AR + AF, smudge proof'],
      ['Clarity', '99%'],
      ['Static', 'ESD anti-static, dustproof'],
      ['Safety', 'Impact resistant, explosion proof'],
      ['Packaging', 'Matte black hanging metal tin'],
    ],
    inBox: ['Privacy glass on its retail card', 'Installation kit', 'Welcome pouch', 'Welcome card'],
    views: [['tin', 'The tin'], ['glass', 'The glass'], ['inside', 'Unboxed']],
  },
  'lens-shield': {
    slug: 'lens-shield',
    page: 'lens-shield.html',
    name: 'Lens Shield',
    full: 'Lens Shield Camera Protector',
    hero: ['Camera protected,', 'photos just as clear.'],
    blurb: 'Individual camera lens rings in real tempered glass. They guard every lens from scratches and knocks without touching photo quality.',
    pack: 'assets/tex/lb_front.webp',
    price: null,
    features: [
      ['0.3 mm', 'Real tempered glass', 'Glass, not plastic film. 9H scratch and impact resistant.'],
      ['99.9%', 'Ultra clear', 'No effect on photo or video quality.'],
      ['AF+AR', 'Dual coating', 'Oleophobic anti-fingerprint and anti-reflection layers.'],
      ['SAFE', 'Anti-shatter', 'If it ever breaks, it cracks into small, safe pieces.'],
      ['CASE', 'Case friendly', 'Fits under phone cases. Flash, autofocus and night mode keep working.'],
    ],
    specs: [
      ['Material', '0.3 mm real tempered glass'],
      ['Hardness', '9H'],
      ['Clarity', '99.9% ultra clear'],
      ['Coatings', 'AF + AR, oleophobic'],
      ['Camera', 'Flash, autofocus, night mode unaffected'],
      ['Fit', 'Individual rings, case friendly'],
      ['Packaging', 'Hanging retail box, magnetic flap'],
      ['Colours', 'Depending on models'],
    ],
    inBox: ['Individual lens rings', 'Removal tool', 'Alignment frame', 'Dust-free cleaning kit'],
    views: [['box', 'The box'], ['tray', 'Rings on tray'], ['rings', 'The rings']],
  },
};

// ── Phone models ─────────────────────────────────────────────────────────────
// Deity is made for HIGH-END models of top brands only (flagships and foldables).
// For foldables the glass is for the cover (outer) screen.
// PLACEHOLDER LIST: replace with the real list. Status per product:
// 'in' (in stock) · 'low' (few left) · 'soon' (coming soon)
const ALL = { 'hd-plus': 'in', privacy: 'in', 'lens-shield': 'in' };
const GLASS = { 'hd-plus': 'in', privacy: 'in' };
export const MODELS = [
  ['Apple', 'iPhone Duo', ALL], ['Apple', 'iPhone 18 Pro Max', ALL], ['Apple', 'iPhone 18 Pro', ALL],
  ['Apple', 'iPhone 17 Pro Max', ALL], ['Apple', 'iPhone 17 Pro', ALL], ['Apple', 'iPhone Air', ALL], ['Apple', 'iPhone 17', ALL],
  ['Apple', 'iPhone 16 Pro Max', ALL], ['Apple', 'iPhone 16 Pro', ALL], ['Apple', 'iPhone 16 Plus', ALL], ['Apple', 'iPhone 16', ALL],
  ['Apple', 'iPhone 15 Pro Max', ALL], ['Apple', 'iPhone 15 Pro', ALL],
  ['Apple', 'iPhone 14 Pro Max', ALL], ['Apple', 'iPhone 14 Pro', ALL],
  ['Apple', 'iPhone 13 Pro Max', ALL], ['Apple', 'iPhone 13 Pro', ALL],
  ['Samsung', 'Galaxy S26 Ultra', ALL], ['Samsung', 'Galaxy S26+', ALL], ['Samsung', 'Galaxy S26', ALL],
  ['Samsung', 'Galaxy S25 Ultra', ALL], ['Samsung', 'Galaxy S25 Edge', ALL], ['Samsung', 'Galaxy S25+', ALL], ['Samsung', 'Galaxy S25', ALL],
  ['Samsung', 'Galaxy S24 Ultra', ALL], ['Samsung', 'Galaxy S24+', GLASS], ['Samsung', 'Galaxy S23 Ultra', ALL],
  ['Samsung', 'Galaxy Z Fold8', ALL], ['Samsung', 'Galaxy Z Flip8', ALL],
  ['Samsung', 'Galaxy Z Fold7', ALL], ['Samsung', 'Galaxy Z Flip7', ALL],
  ['Samsung', 'Galaxy Z Fold6', GLASS], ['Samsung', 'Galaxy Z Flip6', GLASS],
  ['Samsung', 'Galaxy Z Fold5', GLASS], ['Samsung', 'Galaxy Z Flip5', GLASS],
  ['Google', 'Pixel 10 Pro Fold', GLASS], ['Google', 'Pixel 10 Pro XL', GLASS], ['Google', 'Pixel 10 Pro', GLASS],
  ['Google', 'Pixel 9 Pro Fold', GLASS], ['Google', 'Pixel 9 Pro XL', GLASS], ['Google', 'Pixel 9 Pro', GLASS],
  ['OnePlus', 'OnePlus 15', GLASS], ['OnePlus', 'OnePlus 13', GLASS], ['OnePlus', 'OnePlus 12', GLASS], ['OnePlus', 'OnePlus Open', GLASS],
  ['Xiaomi', 'Xiaomi 17 Ultra', GLASS], ['Xiaomi', 'Xiaomi 15 Ultra', GLASS], ['Xiaomi', 'Xiaomi 14 Ultra', GLASS],
  ['Vivo', 'Vivo X300 Pro', GLASS], ['Vivo', 'Vivo X200 Pro', GLASS], ['Vivo', 'Vivo X Fold5', GLASS],
  ['OPPO', 'OPPO Find X9 Pro', GLASS], ['OPPO', 'OPPO Find X8 Pro', GLASS], ['OPPO', 'OPPO Find N5', GLASS],
  ['Honor', 'Honor Magic V5', GLASS], ['Honor', 'Honor Magic V3', GLASS], ['Honor', 'Honor Magic7 Pro', GLASS],
  ['Huawei', 'Huawei Mate X6', GLASS], ['Huawei', 'Huawei Pura 70 Ultra', GLASS],
  ['Motorola', 'Razr 60 Ultra', GLASS], ['Nothing', 'Nothing Phone (3)', GLASS],
].map(([brand, model, stock]) => ({ brand, model, stock }));

// ── Where to buy ─────────────────────────────────────────────────────────────
// Only the Mahaboudha wholesale office is real. The rest are PLACEHOLDERS
// (market areas only, no shop names): replace with your actual retailers.
// lon/lat place the pin on the map.
export const LOCATIONS = [
  { city: 'Kathmandu', area: 'Mahaboudha', name: 'Deity Wholesale (HQ)', type: 'Wholesale', lon: 85.312, lat: 27.704, hq: true,
    note: 'Wholesale rates and stock for shops. WhatsApp before visiting.', map: 'https://www.google.com/maps/search/?api=1&query=Mahaboudha%2C+Kathmandu' },
  { city: 'Kathmandu', area: 'New Road', name: 'Mobile shops · New Road', type: 'Retail', lon: 85.309, lat: 27.703, placeholder: true },
  { city: 'Kathmandu', area: 'Putalisadak', name: 'Mobile shops · Putalisadak', type: 'Retail', lon: 85.322, lat: 27.705, placeholder: true },
  { city: 'Lalitpur', area: 'Pulchowk', name: 'Mobile shops · Pulchowk', type: 'Retail', lon: 85.316, lat: 27.678, placeholder: true },
  { city: 'Bhaktapur', area: 'Suryabinayak', name: 'Mobile shops · Suryabinayak', type: 'Retail', lon: 85.43, lat: 27.666, placeholder: true },
  { city: 'Pokhara', area: 'Chipledhunga', name: 'Mobile shops · Chipledhunga', type: 'Retail', lon: 83.986, lat: 28.217, placeholder: true },
  { city: 'Chitwan', area: 'Narayangarh', name: 'Mobile shops · Narayangarh', type: 'Retail', lon: 84.43, lat: 27.69, placeholder: true },
  { city: 'Butwal', area: 'Traffic Chowk', name: 'Mobile shops · Traffic Chowk', type: 'Retail', lon: 83.448, lat: 27.7, placeholder: true },
  { city: 'Birgunj', area: 'Adarshanagar', name: 'Mobile shops · Adarshanagar', type: 'Retail', lon: 84.877, lat: 27.012, placeholder: true },
  { city: 'Hetauda', area: 'Main Road', name: 'Mobile shops · Hetauda', type: 'Retail', lon: 85.032, lat: 27.428, placeholder: true },
  { city: 'Janakpur', area: 'Bhanu Chowk', name: 'Mobile shops · Bhanu Chowk', type: 'Retail', lon: 85.924, lat: 26.729, placeholder: true },
  { city: 'Biratnagar', area: 'Main Road', name: 'Mobile shops · Biratnagar', type: 'Retail', lon: 87.283, lat: 26.455, placeholder: true },
  { city: 'Dharan', area: 'Bhanu Chowk', name: 'Mobile shops · Dharan', type: 'Retail', lon: 87.284, lat: 26.812, placeholder: true },
  { city: 'Nepalgunj', area: 'Dhamboji', name: 'Mobile shops · Nepalgunj', type: 'Retail', lon: 81.617, lat: 28.05, placeholder: true },
  { city: 'Dhangadhi', area: 'Main Road', name: 'Mobile shops · Dhangadhi', type: 'Retail', lon: 80.59, lat: 28.694, placeholder: true },
];

// Simplified Nepal outline (lon, lat) for the stylised map.
export const NEPAL = [
  [80.06, 28.84], [80.25, 29.2], [80.27, 29.45], [80.55, 29.8], [80.87, 30.1], [81.1, 30.2], [81.52, 30.42], [81.95, 30.25],
  [82.2, 30.07], [82.6, 29.9], [83.0, 29.62], [83.4, 29.42], [83.6, 29.2], [83.9, 29.32], [84.2, 29.24], [84.5, 28.75],
  [84.9, 28.58], [85.2, 28.6], [85.4, 28.3], [85.75, 28.24], [86.0, 27.95], [86.4, 27.92], [86.75, 28.1], [87.1, 27.85],
  [87.5, 27.85], [88.0, 27.88], [88.2, 27.85], [88.15, 27.4], [88.05, 27.0], [88.15, 26.7], [88.0, 26.4], [87.6, 26.4],
  [87.2, 26.4], [86.7, 26.45], [86.2, 26.6], [85.8, 26.6], [85.6, 26.85], [85.2, 26.75], [84.9, 27.0], [84.6, 27.35],
  [84.1, 27.5], [83.8, 27.4], [83.4, 27.45], [83.2, 27.4], [82.8, 27.5], [82.4, 27.7], [81.9, 27.85], [81.4, 28.1],
  [81.0, 28.4], [80.6, 28.6],
];

export const STATUS = { in: 'In stock', low: 'Few left', soon: 'Coming soon' };
