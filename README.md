# Deity website

Dark, gold-lit product site for Deity tempered glass and Lens Shield.
- **Home:** the three packs burst in for the hero, then the camera flies through a field of glass shards and light streaks to each product, ending with all three lined up under “DEITY छ, डर छैन।”.
- **Product pages:** a drag-to-rotate 3D hero, then a pinned scroll story that **unboxes** that product and **installs** it on a 3D phone, step by step (wipe → dry → dust → peel → lay → press → peel; Lens Shield: drawer → tray → clean → lift → press). The Privacy page ends by tilting the phone so the screen goes dark.
- **Ordering is WhatsApp only.** Every “Order on WhatsApp” button opens a chat with +977 970-9119677 with the product (and model, where known) already typed.
- **Hero titles are Nepali**, set in Aakriti. The only slogans on the site: “Born in fire, built to last.” and “Deity cha, dar chaina.”

Plain HTML/CSS/JS + Three.js (bundled locally). No database, no PHP, no build step needed on the server.

```
Deity-Website/
├─ public/            ← everything that goes on cPanel (upload the CONTENTS of this folder)
│  ├─ index.html      home: hero → 3D flight (HD+ · Privacy · Lens Shield · line-up) → specs → range
│  ├─ hd-plus.html  privacy.html  lens-shield.html   product pages: 3D hero + unbox & install story
│  ├─ availability.html   locations.html   404.html
│  ├─ .htaccess       compression, caching, 404, (optional) force-HTTPS
│  └─ assets/
│     ├─ js/data.js   ← EDIT THIS: phone models, stock, shop locations, WhatsApp number + message
│     ├─ js/home.js           home flight · js/stage.js renderer, bloom, embers
│     ├─ js/product-story.js  unbox + install timelines · js/phone.js 3D phone + install-kit props
│     ├─ js/models.js         3D models of the real packs (built from the product photos)
│     ├─ fonts/aakriti*.woff  Nepali display font (see licence note below)
│     ├─ img/  tex/  vendor/three (Three.js r170)
├─ src/build.mjs      regenerates the HTML pages from templates + data.js
├─ src/preeti.mjs     converts Unicode Nepali to the Preeti keyboard layout Aakriti uses
├─ src/brand.mjs      vector icon + DEITY wordmark (brand-kit letterforms)
├─ src/archive-v1/    earlier designs and the old order page, kept for reference (not uploaded)
├─ src/serve.mjs      local preview server
└─ deity-cpanel-upload.zip   ready-to-upload copy of public/
```

## Preview on your computer

```bash
cd "Deity-Website" && npm run serve
```
Then open http://localhost:5180

## Put it live on cPanel

1. cPanel → **File Manager** → open `public_html` (or the folder of your domain/subdomain).
2. **Upload** `deity-cpanel-upload.zip`, then right-click it → **Extract**. Delete the zip afterwards.
3. Make sure `index.html` and `.htaccess` sit directly in `public_html` (turn on *Settings → Show hidden files* to see `.htaccess`).
4. If an older version is already there, delete the old `order.html` (no longer used).
5. Open your domain. Once SSL is active (cPanel → SSL/TLS Status → AutoSSL), uncomment the HTTPS block in `.htaccess`.

## Updating content

- **Phone models / stock / shops / WhatsApp number or message:** edit `public/assets/js/data.js`. Availability and locations read it live: re-upload that one file.
- **Product text, Nepali titles (`np`), specs, prices:** also in `data.js` (`PRODUCTS`). Then run `npm run build` and re-upload the `.html` files.
- **Nepali text:** write normal Unicode Nepali in `data.js` or `build.mjs`; the build converts it for Aakriti and keeps the Unicode for search engines and screen readers.
- **New zip:** `npm run zip` builds and writes a fresh `deity-cpanel-upload.zip`.

## Before launch

- **Aakriti font licence:** it ships with no licence; it is free for personal use and the author should be asked before commercial use. Get permission, or swap in a licensed Nepali display font (the `.ak` class in `style.css`).
- `MODELS` in data.js is a sample list of common phones (the catalogue says "[FULL MODEL LIST]").
- `LOCATIONS` in data.js: only the Mahaboudha wholesale HQ is real; the others are marked `placeholder: true`.
- `price: null` means no price is shown (price is confirmed on WhatsApp). Put e.g. `'Rs 1,200'` to show it.
- The phone in the install scenes is a generic modern phone, not a specific brand.
