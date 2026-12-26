# Home & Garden Cleaning Services — homegardencs.com

Premium Astro static rebuild of the WordPress site at homegardencs.com
(Columbus, OH, since 2022), for
Cloudflare Pages. **Preview only** until Francélio approves the domain
switch — the live WordPress site and DNS are untouched.

## Structure (modular)

- `src/data/site.ts` — central content/data: business, services, hours,
  address, images, results, steps, FAQs. Update content here, one place.
- `src/components/` — one component per section: Header, Hero,
  TrustStrip, Services, BeforeAfter, About, HowItWorks, ServiceArea,
  Faq, Quote, Footer, plus isolated `NovaVexoraChatbot.astro`.
- `src/pages/index.astro` — composition only.
- `src/config.ts` — integration flags (Nova Véxora chatbot).
- `src/styles/global.css` — design tokens + section styles + motion.

## Run

```sh
npm install
npm run dev     # decodes photo assets, then astro dev on :3210
npm run build   # decodes photo assets, then astro build -> dist/
```

Deploy preview: `wrangler pages deploy dist --project-name homegarden-cs`
(Pages Functions in `functions/` are included automatically.)

## Brand — official logo, original artwork cleaned

The logo on the current site is the client's official logo: the
circular house + garden symbol and the "Home & Garden" script
wordmark. An earlier traced-SVG attempt deformed the thin script
strokes, so the shipped logo is the ORIGINAL artwork at original
quality with the blush background removed (alpha extraction +
unmultiply, edges clean, symbol shown complete and uncropped):

- `public/brand/logo-symbol.webp` — house/broom/garden circular symbol
- `public/brand/logo-wordmark.webp` — "Home & Garden" script wordmark
- `public/favicon.png` — whole symbol on the brand blush rounded square
- Stored as base64 in `assets-src/logo-*.webp.b64` / `favicon.png.b64`
  (text-only GitHub connector), decoded by `scripts/decode-assets.mjs`.
- Original JPGs kept as reference in `assets-src/logo-*-original.jpg.b64`
  (decoded to `brand-original/`).

Design tokens in `src/styles/global.css` derive from the logo
(blush `#e9cfc2`, espresso ink, deep garden green).

## Assets note

Photos from the current site are stored as base64 text in `assets-src/`
because the GitHub connector for this repo is text-only;
`scripts/decode-assets.mjs` materializes them into `public/images/`
before dev/build. Captured 2026-12-26: all
three before/after pairs (carpet, sofa, windows). The sofa-after and
window-before files sat behind the origin's bot challenge and were
recovered via the WordPress Photon CDN proxy at original 480×458.

## Facts & honesty rules

- Only verified facts from the current site: services, address
  (3917 Cypress Club Way, Columbus, OH 43219), hours
  (Mon–Fri 8AM–6PM, Sat 9AM–4PM), since 2022.
- Phone/text published on the current site under "Text Messages":
  +1 (614) 957-9721 (`sms:+16149579721`) — shown in header, hero,
  contact, footer, mobile sticky bar and JSON-LD. No email or social
  links are published there; none invented.
- The current site's /booking/ page is an embedded Typebot
  ("homegarden", host bot.reino.digital). The premium site mirrors
  that function with its own quote/booking form (service, property,
  preferred date, frequency) instead of embedding the third-party bot;
  the Nova Véxora chatbot slot remains the future replacement.
- Template Lorem Ipsum testimonials were dropped, not replaced with
  invented reviews.

## Quote form & chatbot slot

- `functions/api/quote.js` is a **preview stub**: validates and returns
  `{ ok: true, preview: true }` without storing/sending. Wire it to the
  real destination (Nova Véxora inbox / email) before launch and update
  the form note copy.
- Nova Véxora chatbot slot: `novaVexoraChatbot` flag in `src/config.ts`, isolated
  component `src/components/NovaVexoraChatbot.astro` mounted in the
  layout. Disabled; no fake chatbot is rendered.

## Stock photo credit

Hero photo (`public/images/hero.jpg`): "Male employee cleaning
floor in restaurant" by Andrea Piacquadio on Pexels
(https://www.pexels.com/photo/male-employee-cleaning-floor-in-restaurant-3769711/),
Pexels License — free to use commercially, no attribution required;
credit recorded here anyway. It replaces the previous site's stock
hero image at the owner's request. The before/after photos and the
official logo are the business's own and are kept as-is.

## Positioning note (2026-12-26)

The owner has shifted focus from residential schedules to the
business side: event venues, clubs and corporate/administrative
environments (commercial / janitorial & facility cleaning). The site
leads with commercial messaging and commercial-first services;
house/deep/garden remain listed until the final service list is
confirmed with the owner.
