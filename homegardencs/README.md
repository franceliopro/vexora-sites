# Home & Garden Cleaning Services — homegardencs.com

Premium Astro static rebuild of the WordPress site at homegardencs.com
(residential & commercial cleaning, Columbus, OH, since 2022), for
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

## Brand — official logo, vectorized

The logo on the current site is the client's official logo. It was
recreated as clean SVG by tracing the original JPGs (threshold +
VTracer spline trace + Scour), preserving symbol, script wordmark,
ink color and blush ground character:

- `public/brand/logo-symbol.svg` — house/broom/garden circular symbol
- `public/brand/logo-wordmark.svg` — "Home & Garden" script wordmark
- `public/favicon.svg` — symbol on the brand blush rounded square
- Original JPGs kept as reference in `assets-src/logo-*-original.jpg.b64`
  (decoded to `brand-original/` by `scripts/decode-assets.mjs`).

Design tokens in `src/styles/global.css` derive from the logo
(blush `#e9cfc2`, espresso ink, deep garden green).

## Assets note

Photos from the current site are stored as base64 text in `assets-src/`
because the GitHub connector for this repo is text-only;
`scripts/decode-assets.mjs` materializes them into `public/images/`
before dev/build. Captured 2026-12-26: team photo (`img01`), carpet
before/after pair, sofa before, window after. The sofa-after and
window-before files were behind an intermittent bot challenge and
could not be captured yet — recapture from the WordPress media library
before launch if the full pairs are wanted.

## Facts & honesty rules

- Only verified facts from the current site: services, address
  (3917 Cypress Club Way, Columbus, OH 43219), hours
  (Mon–Fri 8AM–6PM, Sat 9AM–4PM), since 2022.
- No phone/email is published on the current site — none is invented
  here. Add real contact data in `src/config.ts` when provided.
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
